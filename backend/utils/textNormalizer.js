/**
 * Text normalization and similarity utilities used by BriefReady's
 * programmatic evidence verification and duplicate detection pipeline.
 */

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
  'of', 'with', 'by', 'from', 'as', 'is', 'are', 'was', 'were', 'be',
  'been', 'being', 'should', 'must', 'need', 'needs', 'want', 'wants',
  'will', 'would', 'can', 'could', 'that', 'this', 'it', 'its', 'they',
  'them', 'their', 'we', 'our', 'i', 'my', 'you', 'your', 'user', 'users',
  'client', 'project', 'website', 'app', 'platform', 'system',
]);

/**
 * Normalize punctuation, quotes, hyphens, and whitespace without changing meaning.
 */
export function normalizeText(text = '') {
  return String(text)
    .toLowerCase()
    .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F]/g, '"')
    .replace(/[\u2013\u2014\u2212]/g, '-')
    .replace(/[^a-z0-9'\s-]/g, ' ')
    .replace(/-/g, ' ')
    .replace(/'/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Extract normalized meaningful tokens for similarity/duplicate checks.
 */
export function tokenize(text = '') {
  const normalized = normalizeText(text);
  if (!normalized) return [];
  return normalized
    .split(' ')
    .filter((token) => token.length > 1 && !STOP_WORDS.has(token));
}

/**
 * Compute Jaccard similarity between two strings (0 to 1).
 */
export function jaccardSimilarity(textA = '', textB = '') {
  const normA = normalizeText(textA);
  const normB = normalizeText(textB);

  if (!normA || !normB) return 0;
  if (normA === normB) return 1;

  const setA = new Set(tokenize(normA));
  const setB = new Set(tokenize(normB));

  if (setA.size === 0 || setB.size === 0) return 0;

  let intersection = 0;
  for (const token of setA) {
    if (setB.has(token)) intersection += 1;
  }

  const union = setA.size + setB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

/**
 * Safely parse JSON from an AI text response, stripping code fences if present.
 */
export function parseJsonSafely(rawText) {
  if (typeof rawText !== 'string' || !rawText.trim()) {
    throw new Error('Empty AI response');
  }

  const trimmed = rawText.trim();

  // Direct parse first
  try {
    return JSON.parse(trimmed);
  } catch {
    // Strip markdown fences if the model wrapped JSON
    const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fenceMatch?.[1]) {
      return JSON.parse(fenceMatch[1].trim());
    }

    // Fallback: extract outermost JSON object
    const firstBrace = trimmed.indexOf('{');
    const lastBrace = trimmed.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(trimmed.slice(firstBrace, lastBrace + 1));
    }

    throw new Error('Could not parse structured JSON from AI response');
  }
}
