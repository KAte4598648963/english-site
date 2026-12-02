/*
 * Shared helpers for /api functions.
 * Storage: Upstash Redis via its REST API (no npm packages needed).
 * Env vars (set automatically when Upstash is connected to the Vercel project):
 *   KV_REST_API_URL + KV_REST_API_TOKEN   (or UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN)
 *   TEACHER_PASSWORD                      — password for the teacher cabinet (set by hand)
 *
 * Data layout:
 *   es:students            hash  code -> {"name":..., "created":ms}
 *   es:ans:<code>          hash  lessonId -> {"d":{exerciseId: state, _notes, _vocab, _summary}, "t":ms}
 */
const crypto = require('crypto');

const REDIS_URL = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '').replace(/\/$/, '');
const REDIS_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';

const STUDENTS = 'es:students';
const ans = (code) => 'es:ans:' + code;

class ApiError extends Error {
  constructor(status, code) {
    super(code);
    this.status = status;
    this.code = code;
  }
}

function hasStorage() {
  return !!(REDIS_URL && REDIS_TOKEN);
}

async function redis(path, body) {
  if (!hasStorage()) throw new ApiError(503, 'no_storage');
  const r = await fetch(REDIS_URL + path, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + REDIS_TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new ApiError(502, 'storage_error');
  return j;
}

/** One Redis command: cmd('HGET', key, field) */
async function cmd(...args) {
  const j = await redis('', args);
  if (j.error) throw new ApiError(502, 'storage_error');
  return j.result;
}

/** Several commands in one round trip; returns array of results */
async function pipeline(cmds) {
  if (!cmds.length) return [];
  const j = await redis('/pipeline', cmds);
  return (Array.isArray(j) ? j : []).map((x) => (x && !x.error ? x.result : null));
}

/** Redis HGETALL returns [k1, v1, k2, v2…] over REST */
function pairs(arr) {
  const out = {};
  if (Array.isArray(arr)) for (let i = 0; i + 1 < arr.length; i += 2) out[arr[i]] = arr[i + 1];
  else if (arr && typeof arr === 'object') Object.assign(out, arr);
  return out;
}

function parse(s, fallback) {
  try {
    return JSON.parse(s);
  } catch (e) {
    return fallback;
  }
}

/* ---------- codes ---------- */
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no 0/O, 1/I/L
function newCode() {
  let s = '';
  for (let i = 0; i < 8; i++) s += ALPHABET[crypto.randomInt(ALPHABET.length)];
  return s;
}
/** "abcd-efgh " -> "ABCDEFGH"; returns '' if it cannot be a code */
function normCode(c) {
  const s = String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  return /^[A-Z0-9]{8}$/.test(s) ? s : '';
}
const prettyCode = (c) => c.slice(0, 4) + '-' + c.slice(4);

const LESSON_RE = /^[a-z0-9][a-z0-9-]{0,59}$/;

/* ---------- http ---------- */
function body(req) {
  const b = req.body;
  if (b && typeof b === 'object') return b;
  if (typeof b === 'string') return parse(b, {}) || {};
  return {};
}

function send(res, status, obj) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(obj));
}

/** Wrap a handler: only POST, JSON errors */
function handler(fn) {
  return async (req, res) => {
    if (req.method !== 'POST') return send(res, 405, { error: 'method' });
    try {
      const out = await fn(req, body(req));
      send(res, 200, out || { ok: true });
    } catch (e) {
      if (e instanceof ApiError) return send(res, e.status, { error: e.code });
      console.error(e);
      send(res, 500, { error: 'server' });
    }
  };
}

function safeEqual(a, b) {
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

module.exports = { ApiError, cmd, pipeline, pairs, parse, newCode, normCode, prettyCode, handler, safeEqual, hasStorage, STUDENTS, ans, LESSON_RE };
