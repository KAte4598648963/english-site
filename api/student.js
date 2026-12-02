/*
 * POST /api/student
 *   { action: 'login', code }                      -> { name, code }
 *   { action: 'load',  code }                      -> { name, lessons: { lessonId: { d, t } } }
 *   { action: 'save',  code, lessons: { lessonId: { d, t } } } -> { ok }
 *     an empty d removes the lesson (student reset it)
 */
const db = require('./_lib/db');

const MAX_BYTES = 300 * 1024;

async function student(code) {
  const c = db.normCode(code);
  if (!c) throw new db.ApiError(404, 'bad_code');
  const raw = await db.cmd('HGET', db.STUDENTS, c);
  if (!raw) throw new db.ApiError(404, 'bad_code');
  return { code: c, info: db.parse(raw, {}) || {} };
}

module.exports = db.handler(async (req, b) => {
  const action = b.action;
  const st = await student(b.code);

  if (action === 'login') return { name: st.info.name || '', code: db.prettyCode(st.code) };

  if (action === 'load') {
    const all = db.pairs(await db.cmd('HGETALL', db.ans(st.code)));
    const lessons = {};
    Object.keys(all).forEach((id) => {
      const v = db.parse(all[id], null);
      if (v && v.d) lessons[id] = v;
    });
    return { name: st.info.name || '', lessons };
  }

  if (action === 'save') {
    const input = b.lessons && typeof b.lessons === 'object' ? b.lessons : null;
    if (!input) throw new db.ApiError(400, 'bad_request');
    const set = [];
    const del = [];
    for (const id of Object.keys(input).slice(0, 200)) {
      if (!db.LESSON_RE.test(id)) continue;
      const item = input[id] || {};
      const d = item.d && typeof item.d === 'object' ? item.d : {};
      const t = Number(item.t) || Date.now();
      if (!Object.keys(d).length) {
        del.push(id);
        continue;
      }
      const json = JSON.stringify({ d, t });
      if (json.length > MAX_BYTES) throw new db.ApiError(413, 'too_big');
      set.push(id, json);
    }
    const cmds = [];
    if (set.length) cmds.push(['HSET', db.ans(st.code), ...set]);
    if (del.length) cmds.push(['HDEL', db.ans(st.code), ...del]);
    await db.pipeline(cmds);
    return { ok: true, t: Date.now() };
  }

  throw new db.ApiError(400, 'bad_action');
});
