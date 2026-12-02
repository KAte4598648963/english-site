/*
 * POST /api/teacher   (header  X-Teacher-Key: <TEACHER_PASSWORD>)
 *   { action: 'check' }                     -> { ok }
 *   { action: 'list' }                      -> { students: [{ code, name, created, last, lessons: { id: { t, done, total } } }] }
 *   { action: 'add', name }                 -> { code, name }
 *   { action: 'rename', code, name }        -> { ok }
 *   { action: 'remove', code }              -> { ok }   (deletes the student and all their answers)
 *   { action: 'student', code }             -> { code, name, lessons: { id: { d, t } } }
 */
const db = require('./_lib/db');

function auth(req) {
  const pass = process.env.TEACHER_PASSWORD;
  if (!pass) throw new db.ApiError(503, 'no_teacher_password');
  let key = req.headers['x-teacher-key'] || '';
  try {
    key = decodeURIComponent(key); // client encodes so non-latin passwords survive the header
  } catch (e) {
    /* keep raw */
  }
  if (!key || !db.safeEqual(key, pass)) throw new db.ApiError(401, 'bad_password');
}

function cleanName(n) {
  const s = String(n || '').replace(/\s+/g, ' ').trim().slice(0, 60);
  if (!s) throw new db.ApiError(400, 'bad_name');
  return s;
}

async function existing(code) {
  const c = db.normCode(code);
  if (!c) throw new db.ApiError(404, 'bad_code');
  const raw = await db.cmd('HGET', db.STUDENTS, c);
  if (!raw) throw new db.ApiError(404, 'bad_code');
  return { code: c, info: db.parse(raw, {}) || {} };
}

module.exports = db.handler(async (req, b) => {
  auth(req);
  const action = b.action;

  if (action === 'check') {
    if (!db.hasStorage()) throw new db.ApiError(503, 'no_storage');
    return { ok: true };
  }

  if (action === 'list') {
    const all = db.pairs(await db.cmd('HGETALL', db.STUDENTS));
    const codes = Object.keys(all);
    const answers = await db.pipeline(codes.map((c) => ['HGETALL', db.ans(c)]));
    const students = codes.map((code, i) => {
      const info = db.parse(all[code], {}) || {};
      const raw = db.pairs(answers[i]);
      const lessons = {};
      let last = 0;
      Object.keys(raw).forEach((id) => {
        const v = db.parse(raw[id], null);
        if (!v || !v.d) return;
        const s = v.d._summary || {};
        lessons[id] = { t: v.t || 0, done: s.done || 0, total: s.total || 0 };
        last = Math.max(last, v.t || 0);
      });
      return { code: db.prettyCode(code), name: info.name || '', created: info.created || 0, last, lessons };
    });
    students.sort((a, b2) => (b2.last || b2.created) - (a.last || a.created));
    return { students };
  }

  if (action === 'add') {
    const name = cleanName(b.name);
    for (let i = 0; i < 6; i++) {
      const code = db.newCode();
      const ok = await db.cmd('HSETNX', db.STUDENTS, code, JSON.stringify({ name, created: Date.now() }));
      if (ok === 1) return { code: db.prettyCode(code), name };
    }
    throw new db.ApiError(500, 'server');
  }

  if (action === 'rename') {
    const st = await existing(b.code);
    st.info.name = cleanName(b.name);
    await db.cmd('HSET', db.STUDENTS, st.code, JSON.stringify(st.info));
    return { ok: true };
  }

  if (action === 'remove') {
    const st = await existing(b.code);
    await db.pipeline([
      ['HDEL', db.STUDENTS, st.code],
      ['DEL', db.ans(st.code)]
    ]);
    return { ok: true };
  }

  if (action === 'student') {
    const st = await existing(b.code);
    const raw = db.pairs(await db.cmd('HGETALL', db.ans(st.code)));
    const lessons = {};
    Object.keys(raw).forEach((id) => {
      const v = db.parse(raw[id], null);
      if (v && v.d) lessons[id] = v;
    });
    return { code: db.prettyCode(st.code), name: st.info.name || '', lessons };
  }

  throw new db.ApiError(400, 'bad_action');
});
