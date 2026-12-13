import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const LOCAL_DATA_DIR = path.resolve(__dirname, '../.data');
const LOCAL_STORE_PATH = path.join(LOCAL_DATA_DIR, 'shared-briefs.json');
const MAX_LOCAL_BRIEFS = 200;

const DEFAULT_SIGN_OFF = () => ({
  client: { signed: false, name: '', note: '', signedAt: null },
  developer: { signed: false, name: '', note: '', signedAt: null },
});

function getSupabaseConfig() {
  const url = (process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const key = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    ''
  ).trim();
  if (url && key) {
    return { url, key };
  }
  return null;
}

export function getStorageMode() {
  return getSupabaseConfig() ? 'supabase-postgresql' : 'local-persistent-store';
}

export function computeAlignmentStatus(signOff) {
  const clientSigned = Boolean(signOff?.client?.signed);
  const devSigned = Boolean(signOff?.developer?.signed);
  if (clientSigned && devSigned) return 'mutually_approved';
  if (clientSigned && !devSigned) return 'waiting_developer';
  if (!clientSigned && devSigned) return 'waiting_client';
  return 'in_review';
}

function normalizeSignOff(input) {
  const base = DEFAULT_SIGN_OFF();
  return {
    client: {
      signed: Boolean(input?.client?.signed),
      name: String(input?.client?.name || '').trim(),
      note: String(input?.client?.note || '').trim(),
      signedAt: input?.client?.signedAt || null,
    },
    developer: {
      signed: Boolean(input?.developer?.signed),
      name: String(input?.developer?.name || '').trim(),
      note: String(input?.developer?.note || '').trim(),
      signedAt: input?.developer?.signedAt || null,
    },
    ...(!input ? base : {}),
  };
}

function makeHttpError(statusCode, userMessage) {
  const err = new Error(userMessage);
  err.statusCode = statusCode;
  err.userMessage = userMessage;
  return err;
}

/* ==================== SUPABASE POSTGRESQL REST ADAPTER ==================== */
async function supabaseRequest(method, queryPath, body = null, extraHeaders = {}) {
  const cfg = getSupabaseConfig();
  const res = await fetch(`${cfg.url}/rest/v1/${queryPath}`, {
    method,
    headers: {
      apikey: cfg.key,
      Authorization: `Bearer ${cfg.key}`,
      'Content-Type': 'application/json',
      ...extraHeaders,
    },
    ...(body !== null ? { body: JSON.stringify(body) } : {}),
  });

  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }

  if (!res.ok) {
    throw makeHttpError(
      502,
      'Could not reach the Supabase database right now. Please check SUPABASE_URL and schema setup.'
    );
  }
  return json;
}

/* ==================== LOCAL JSON FILE STORE ADAPTER ==================== */
function readLocalStore() {
  try {
    if (!fs.existsSync(LOCAL_STORE_PATH)) return {};
    const raw = fs.readFileSync(LOCAL_STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeLocalStore(records) {
  fs.mkdirSync(LOCAL_DATA_DIR, { recursive: true });

  // Prune expired records and keep store bounded
  const now = Date.now();
  const activeEntries = Object.entries(records).filter(([, rec]) => {
    const exp = Date.parse(rec?.expiresAt || '');
    return Number.isNaN(exp) || exp > now;
  });

  const bounded =
    activeEntries.length > MAX_LOCAL_BRIEFS
      ? activeEntries.slice(activeEntries.length - MAX_LOCAL_BRIEFS)
      : activeEntries;

  fs.writeFileSync(LOCAL_STORE_PATH, JSON.stringify(Object.fromEntries(bounded), null, 2), 'utf8');
}

function formatRecord(rec) {
  const signOff = normalizeSignOff(rec.signOff || rec.sign_off);
  return {
    token: rec.token,
    brief: rec.brief || rec.brief_data,
    previousBrief: rec.previousBrief ?? rec.previous_brief ?? null,
    signOff,
    alignmentStatus: computeAlignmentStatus(signOff),
    createdAt: rec.createdAt || rec.created_at,
    updatedAt: rec.updatedAt || rec.updated_at,
    expiresAt: rec.expiresAt || rec.expires_at,
    storageMode: getStorageMode(),
  };
}

/**
 * Create a new opt-in persistent shared brief behind a secure random token.
 */
export async function createSharedBrief({
  brief,
  previousBrief = null,
  signOff,
  expiresInDays = 14,
}) {
  const token = crypto.randomBytes(12).toString('base64url');
  const now = new Date();
  const expiresAt = new Date(now.getTime() + expiresInDays * 24 * 60 * 60 * 1000).toISOString();
  const normalizedSignOff = normalizeSignOff(signOff);
  const timestamp = now.toISOString();

  if (getSupabaseConfig()) {
    const rows = await supabaseRequest(
      'POST',
      'shared_briefs',
      {
        token,
        brief_data: brief,
        previous_brief: previousBrief,
        sign_off: normalizedSignOff,
        created_at: timestamp,
        updated_at: timestamp,
        expires_at: expiresAt,
      },
      { Prefer: 'return=representation' }
    );
    const created = Array.isArray(rows) ? rows[0] : rows;
    return formatRecord(
      created || {
        token,
        brief_data: brief,
        previous_brief: previousBrief,
        sign_off: normalizedSignOff,
        created_at: timestamp,
        updated_at: timestamp,
        expires_at: expiresAt,
      }
    );
  }

  const store = readLocalStore();
  const record = {
    token,
    brief,
    previousBrief,
    signOff: normalizedSignOff,
    createdAt: timestamp,
    updatedAt: timestamp,
    expiresAt,
  };
  store[token] = record;
  writeLocalStore(store);
  return formatRecord(record);
}

/**
 * Load a shared brief by token, rejecting missing or expired links cleanly.
 */
export async function getSharedBrief(token) {
  let record = null;

  if (getSupabaseConfig()) {
    const rows = await supabaseRequest(
      'GET',
      `shared_briefs?token=eq.${encodeURIComponent(token)}&select=*`
    );
    record = Array.isArray(rows) && rows.length > 0 ? rows[0] : null;
  } else {
    const store = readLocalStore();
    record = store[token] || null;
  }

  if (!record) {
    throw makeHttpError(404, 'This shared brief link was not found or has been revoked.');
  }

  const expiresAtMs = Date.parse(record.expiresAt || record.expires_at);
  if (!Number.isNaN(expiresAtMs) && expiresAtMs <= Date.now()) {
    throw makeHttpError(410, 'This shared brief link has expired. Ask the sender to generate a fresh link.');
  }

  return formatRecord(record);
}

/**
 * Persist edits, answers, updated brief versions, or sign-off changes to an existing shared brief.
 */
export async function updateSharedBrief(token, updates) {
  const existing = await getSharedBrief(token);
  const updatedAt = new Date().toISOString();

  const nextBrief = updates.brief !== undefined ? updates.brief : existing.brief;
  const nextPrev =
    updates.previousBrief !== undefined ? updates.previousBrief : existing.previousBrief;
  const nextSignOff =
    updates.signOff !== undefined ? normalizeSignOff(updates.signOff) : existing.signOff;

  if (getSupabaseConfig()) {
    const rows = await supabaseRequest(
      'PATCH',
      `shared_briefs?token=eq.${encodeURIComponent(token)}`,
      {
        brief_data: nextBrief,
        previous_brief: nextPrev,
        sign_off: nextSignOff,
        updated_at: updatedAt,
      },
      { Prefer: 'return=representation' }
    );
    const saved = Array.isArray(rows) && rows.length > 0 ? rows[0] : null;
    return formatRecord(
      saved || {
        ...existing,
        brief: nextBrief,
        previousBrief: nextPrev,
        signOff: nextSignOff,
        updatedAt,
      }
    );
  }

  const store = readLocalStore();
  const nextRecord = {
    token: existing.token,
    brief: nextBrief,
    previousBrief: nextPrev,
    signOff: nextSignOff,
    createdAt: existing.createdAt,
    updatedAt,
    expiresAt: existing.expiresAt,
  };
  store[token] = nextRecord;
  writeLocalStore(store);
  return formatRecord(nextRecord);
}

/**
 * Record or withdraw Client or Developer sign-off on a shared brief.
 */
export async function signOffSharedBrief(token, { role, signed, name, note = '' }) {
  const existing = await getSharedBrief(token);
  const nextSignOff = {
    ...existing.signOff,
    [role]: {
      signed: Boolean(signed),
      name: signed ? name.trim() : '',
      note: signed ? note.trim() : '',
      signedAt: signed ? new Date().toISOString() : null,
    },
  };
  return updateSharedBrief(token, { signOff: nextSignOff });
}

/**
 * Permanently delete/revoke a shared review link.
 */
export async function deleteSharedBrief(token) {
  if (getSupabaseConfig()) {
    await supabaseRequest('DELETE', `shared_briefs?token=eq.${encodeURIComponent(token)}`);
    return { deleted: true };
  }

  const store = readLocalStore();
  if (store[token]) {
    delete store[token];
    writeLocalStore(store);
  }
  return { deleted: true };
}
