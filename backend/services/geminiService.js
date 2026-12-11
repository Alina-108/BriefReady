import { GoogleGenAI } from '@google/genai';
import { parseJsonSafely } from '../utils/textNormalizer.js';

// Fast structured-JSON primary model with automatic failover chain for reliability & Free Tier quota resilience
const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
const FALLBACK_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
  'gemini-3.6-flash',
  'gemini-3.8-flash',
  'gemini-4-hydrogen',
];

const REQUEST_TIMEOUT_MS = 22_000;
const TRANSIENT_RETRY_DELAY_MS = 350;
const COOLDOWN_429_MS = 5 * 60 * 1000; // 5 minutes for rate-limited / exhausted quota models
const COOLDOWN_503_MS = 15 * 1000; // 15 seconds for brief transient overload spikes

let cachedClient = null;
let cachedKeyFingerprint = null;
const modelCooldownUntil = new Map();

/**
 * Resolve the configured primary Gemini model.
 * Replaces deprecated legacy model names with the fast default automatically.
 */
export function getConfiguredModel() {
  const configured = (process.env.GEMINI_MODEL || '').trim();
  if (!configured) return DEFAULT_MODEL;
  if (/^gemini-(1\.5|2\.0|2\.5)-/i.test(configured) || configured === 'gemini-4-argon') {
    return DEFAULT_MODEL;
  }
  return configured;
}

/**
 * Choose the lowest-latency supported thinking_level for a given model.
 * - Flash-Lite & 3.6 Flash support 'minimal' (near-off thinking, fastest JSON extraction)
 * - Gemini 4 & 3.8 Flash support 'low' (much faster than default 'high')
 */
function getFastThinkingLevel(model) {
  const override = (process.env.GEMINI_THINKING_LEVEL || '').trim().toLowerCase();
  const supportsMinimal = /^gemini-(3\.5-flash-lite|3\.1-flash-lite|3\.6-flash)/i.test(model);

  if (override) {
    if (override === 'minimal' && !supportsMinimal) return 'low';
    return override;
  }

  return supportsMinimal ? 'minimal' : 'low';
}

/**
 * Build the ordered list of models to try for this request, placing non-cooled-down models first.
 */
function getCandidateModels() {
  const primary = getConfiguredModel();
  const ordered = [primary, ...FALLBACK_MODELS.filter((m) => m !== primary)];
  const now = Date.now();

  const ready = ordered.filter((m) => (modelCooldownUntil.get(m) || 0) <= now);
  const cooling = ordered.filter((m) => (modelCooldownUntil.get(m) || 0) > now);

  return [...ready, ...cooling];
}

function markCooldown(model, status) {
  if (status === 429) {
    modelCooldownUntil.set(model, Date.now() + COOLDOWN_429_MS);
  } else if (status === 503 || status === 504) {
    modelCooldownUntil.set(model, Date.now() + COOLDOWN_503_MS);
  }
}

function getClient() {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    const err = new Error('AI service is not configured on the server.');
    err.statusCode = 503;
    err.userMessage =
      'BriefReady is almost ready, but the AI service key is missing on the server. Please check the backend environment configuration.';
    throw err;
  }

  // Re-initialize only if key length/suffix changes (never store or log raw key)
  const fingerprint = `${apiKey.length}:${apiKey.slice(-4)}`;
  if (!cachedClient || cachedKeyFingerprint !== fingerprint) {
    cachedClient = new GoogleGenAI({ apiKey });
    cachedKeyFingerprint = fingerprint;
  }
  return cachedClient;
}

function getErrorStatus(error) {
  return error?.status || error?.statusCode || error?.response?.status;
}

function isAuthError(error) {
  const status = getErrorStatus(error);
  const bodyStr = String(error?.body || error?.message || '');
  return (
    status === 401 ||
    status === 403 ||
    bodyStr.includes('API_KEY_INVALID') ||
    bodyStr.includes('PERMISSION_DENIED')
  );
}

function isFailoverError(error) {
  const status = getErrorStatus(error);
  if (status === 404 || status === 429 || status === 500 || status === 502 || status === 503 || status === 504) {
    return true;
  }
  const msg = String(error?.message || '').toLowerCase();
  return (
    msg.includes('timeout') ||
    msg.includes('aborted') ||
    msg.includes('overloaded') ||
    msg.includes('high demand') ||
    msg.includes('rate limit') ||
    msg.includes('temporarily unavailable')
  );
}

function isParseOrValidationError(error) {
  const msg = String(error?.message || '').toLowerCase();
  return (
    error?.name === 'ZodError' ||
    msg.includes('json') ||
    msg.includes('empty json') ||
    msg.includes('unexpected token')
  );
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Call Gemini Interactions API with structured JSON output, Zod validation,
 * privacy-first `store: false`, minimal/low thinking latency, disabled slow SDK retries,
 * and instant multi-model failover on 429/503 spikes.
 */
export async function generateStructuredJson({
  systemInstruction,
  input,
  jsonSchema,
  zodSchema,
  maxOutputTokens = 3072,
}) {
  const client = getClient();
  const candidates = getCandidateModels();

  let lastError = null;
  let sawRateLimit = false;

  for (const model of candidates) {
    const thinkingLevel = getFastThinkingLevel(model);

    // Up to 2 tries on the same model ONLY if it returned malformed JSON; 0 retries on 429/503 (fail over immediately)
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const startedAt = Date.now();
      try {
        const interaction = await client.interactions.create(
          {
            model,
            system_instruction: systemInstruction,
            input,
            store: false,
            response_format: {
              type: 'text',
              mime_type: 'application/json',
              schema: jsonSchema,
            },
            generation_config: {
              thinking_level: thinkingLevel,
              max_output_tokens: maxOutputTokens,
            },
          },
          {
            // Disable SDK's slow ~34s internal backoff so we can fail over to a healthy model in ~0.5s
            retries: { strategy: 'none' },
            timeoutMs: REQUEST_TIMEOUT_MS,
          }
        );

        const rawText = interaction?.output_text;
        if (!rawText || typeof rawText !== 'string') {
          throw new Error('Empty JSON text returned by Gemini');
        }

        const parsed = parseJsonSafely(rawText);
        const validated = zodSchema.parse(parsed);
        const elapsedMs = Date.now() - startedAt;
        console.log(`[BriefReady AI] ${model} (${thinkingLevel}) ok in ${elapsedMs}ms`);
        return validated;
      } catch (error) {
        lastError = error;
        const status = getErrorStatus(error);
        const elapsedMs = Date.now() - startedAt;

        if (isAuthError(error) || status === 503 && error?.userMessage) {
          // Never retry or fail over on invalid API key
          console.error(`[BriefReady AI] ${model} auth error (${status}) in ${elapsedMs}ms`);
          break;
        }

        if (status === 429) {
          sawRateLimit = true;
        }

        if (isFailoverError(error)) {
          markCooldown(model, status);
          console.warn(
            `[BriefReady AI] ${model} -> HTTP ${status || 'timeout'} in ${elapsedMs}ms, failing over immediately`
          );
          break; // Immediately move to next model in candidates list
        }

        if (attempt === 0 && isParseOrValidationError(error)) {
          await sleep(TRANSIENT_RETRY_DELAY_MS);
          continue;
        }

        break;
      }
    }

    if (isAuthError(lastError)) {
      break;
    }
  }

  // Produce a safe, helpful user-facing error without leaking sensitive text or stack traces
  const wrapped = new Error('Gemini structured generation failed');
  const status = getErrorStatus(lastError);

  if (isAuthError(lastError)) {
    wrapped.statusCode = 502;
    wrapped.userMessage =
      'The Gemini API key on the server appears invalid or inactive. Please verify GEMINI_API_KEY in backend/.env.';
  } else if (status === 429 || sawRateLimit) {
    wrapped.statusCode = 429;
    wrapped.userMessage =
      'Our AI analyser is temporarily busy due to high demand. Please wait a few seconds and try again.';
  } else if (status === 503 && lastError?.userMessage) {
    wrapped.statusCode = 503;
    wrapped.userMessage = lastError.userMessage;
  } else {
    wrapped.statusCode = 502;
    wrapped.userMessage =
      'We could not complete the analysis right now. Please try clicking the button again in a moment.';
  }

  throw wrapped;
}

