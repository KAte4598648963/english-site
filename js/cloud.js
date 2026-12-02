/*
 * Cloud: student accounts by code + teacher "view as student".
 * Loaded right after storage.js. Wraps ENG.store methods in place (app.js keeps a reference to the same object).
 *
 * Student mode (default): if the student entered a code from the teacher, every change of a lesson is
 *   also sent to /api/student (debounced). localStorage stays the primary store, so the site works offline
 *   and without an account exactly as before.
 * View mode (index.html?view=CODE): the teacher sees the student's saved answers. Lesson data comes from
 *   /api/teacher and lives only in memory — nothing is written to the teacher's browser or to the student.
 */
(function () {
  'use strict';
  const ENG = window.ENG;
  const S = ENG.store;
  const h = ENG.h;
  const orig = { get: S.get, set: S.set, del: S.del, names: S.names };
  const SKIP = { _pos: 1, _timer: 1 }; // device-only lesson keys, not synced
  const TEACHER_KEY = 'es-teacher-key';
  const clone = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));

  /* ---------- API ---------- */
  async function api(path, payload, opts) {
    opts = opts || {};
    const headers = { 'Content-Type': 'application/json' };
    if (opts.teacherKey) headers['X-Teacher-Key'] = encodeURIComponent(opts.teacherKey);
    let r;
    try {
      r = await fetch('/api/' + path, { method: 'POST', headers, body: JSON.stringify(payload), keepalive: !!opts.keepalive, cache: 'no-store' });
    } catch (e) {
      const err = new Error('offline');
      err.code = 'offline';
      throw err;
    }
    let j = {};
    try {
      j = await r.json();
    } catch (e) {
      /* not json */
    }
    if (!r.ok) {
      const err = new Error(j.error || 'http_' + r.status);
      err.code = j.error || (r.status === 404 ? 'no_api' : 'http');
      err.status = r.status;
      throw err;
    }
    return j;
  }
  ENG.api = api;
  ENG.apiErrorText = function (e) {
    const c = e && e.code;
    if (c === 'bad_code') return 'Такого коду немає. Перевір, будь ласка, ще раз.';
    if (c === 'offline') return 'Немає зв’язку з інтернетом.';
    if (c === 'no_storage') return 'Сервер ще не налаштований (не підключена база даних).';
    if (c === 'no_teacher_password') return 'На сервері не заданий пароль вчителя (TEACHER_PASSWORD).';
    if (c === 'bad_password') return 'Неправильний пароль.';
    if (c === 'no_api') return 'Сервер недоступний на цій адресі.';
    return 'Щось пішло не так. Спробуй ще раз трохи згодом.';
  };

  function afterInit(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(fn, 0));
    else setTimeout(fn, 0);
  }
  const rerender = () => afterInit(() => ENG.route && ENG.route());

  /** Lesson scopes that have data in this browser */
  function localScopes() {
    const out = {};
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i) || '';
        const m = /^eng:([^:]+):/.exec(k);
        if (m && m[1] !== '_app') out[m[1]] = 1;
      }
    } catch (e) {
      /* ignore */
    }
    return Object.keys(out);
  }
  /** All synced data of one lesson: { exerciseId: state, _notes, _vocab, _summary } */
  function snapshot(scope) {
    const o = {};
    orig.names.call(S, scope).forEach((n) => {
      if (SKIP[n]) return;
      const v = orig.get.call(S, scope, n, undefined);
      if (v !== undefined) o[n] = v;
    });
    return o;
  }

  const viewCode = new URLSearchParams(location.search).get('view');
  if (viewCode) initView(viewCode);
  else initStudent();

  /* =====================================================================
   * Teacher: view a student's lessons (read-only, in memory)
   * ===================================================================== */
  function initView(code) {
    const mem = {};
    S.persistent = true;
    S.get = function (scope, name, fallback) {
      if (scope === '_app') return orig.get.call(S, scope, name, fallback);
      const s = mem[scope];
      return s && name in s ? clone(s[name]) : fallback;
    };
    S.set = function (scope, name, value) {
      if (scope === '_app') {
        if (name !== 'last') orig.set.call(S, scope, name, value);
        return;
      }
      (mem[scope] = mem[scope] || {})[name] = clone(value);
    };
    S.del = function (scope, name) {
      if (scope === '_app') return orig.del.call(S, scope, name);
      if (mem[scope]) delete mem[scope][name];
    };
    S.names = function (scope) {
      return scope === '_app' ? orig.names.call(S, scope) : Object.keys(mem[scope] || {});
    };
    ENG.cloud = { mode: 'view' };

    document.body.classList.add('es-viewing');
    const label = h('span', { class: 'es-chip-name' }, 'Завантажую…');
    const chip = h('a', { class: 'es-view-chip', href: 'teacher.html', title: 'Перегляд відповідей учня — зміни тут не зберігаються. Натисни, щоб повернутися до кабінету.' }, h('span', { 'aria-hidden': 'true' }, '👀'), label, h('span', { class: 'es-chip-note' }, 'перегляд'));
    const refresh = h('button', { class: 'icon-btn', type: 'button', title: 'Оновити відповіді', 'aria-label': 'Оновити відповіді', onclick: () => load(true) }, ENG.icon('reset'));
    const theme = document.getElementById('themeBtn');
    theme.parentNode.insertBefore(chip, theme);
    theme.parentNode.insertBefore(refresh, theme);
    const foot = document.querySelector('.sidebar-foot');
    if (foot) foot.textContent = 'Режим перегляду: відповіді учня. Зміни тут не зберігаються.';

    function load(again) {
      const key = localStorage.getItem(TEACHER_KEY);
      if (!key) {
        label.textContent = 'увійди в кабінет';
        ENG.toast('Спершу увійди в кабінет вчителя');
        return;
      }
      refresh.disabled = true;
      api('teacher', { action: 'student', code }, { teacherKey: key })
        .then((r) => {
          Object.keys(mem).forEach((k) => delete mem[k]);
          Object.keys(r.lessons || {}).forEach((id) => (mem[id] = clone(r.lessons[id].d)));
          label.textContent = r.name || r.code;
          document.title = (r.name || r.code) + ' — English Studio';
          if (again) ENG.toast('Відповіді оновлено');
          rerender();
        })
        .catch((e) => {
          label.textContent = 'помилка';
          ENG.toast(ENG.apiErrorText(e), 'bad');
        })
        .finally(() => (refresh.disabled = false));
    }
    load(false);
  }

  /* =====================================================================
   * Student: code login + background sync
   * ===================================================================== */
  function initStudent() {
    let acct = orig.get.call(S, '_app', 'student', null); // { code, name }
    const meta = () => orig.get.call(S, '_app', 'cloudMeta', {}); // lessonId -> last local change (ms)
    const setMeta = (m) => orig.set.call(S, '_app', 'cloudMeta', m);
    const dirty = new Set();
    let timer = null;
    let retryTimer = null;
    let status = 'idle'; // idle | saving | saved | offline
    let syncing = false;
    let synced = false; // pushes wait until the first merge with the server is done

    /* `_summary` is recalculated on every lesson open, so it does not count as a real change (mtime). */
    function touched(scope, name) {
      if (name !== '_summary') {
        const m = meta();
        m[scope] = Date.now();
        setMeta(m);
      }
      if (!acct) return;
      dirty.add(scope);
      clearTimeout(timer);
      timer = setTimeout(flush, 1200);
      if (synced) setStatus('saving');
    }

    S.set = function (scope, name, value) {
      if (scope === '_app' || SKIP[name]) return orig.set.call(S, scope, name, value);
      const before = JSON.stringify(orig.get.call(S, scope, name, null));
      orig.set.call(S, scope, name, value);
      if (JSON.stringify(value === undefined ? null : value) !== before) touched(scope, name);
    };
    S.del = function (scope, name) {
      const had = scope !== '_app' && !SKIP[name] && orig.get.call(S, scope, name, undefined) !== undefined;
      orig.del.call(S, scope, name);
      if (had) touched(scope, name);
    };

    function flush(keepalive) {
      clearTimeout(timer);
      if (!acct || !dirty.size || !synced) return Promise.resolve();
      const m = meta();
      const lessons = {};
      dirty.forEach((s) => (lessons[s] = { d: snapshot(s), t: m[s] || 0 }));
      const sent = Array.from(dirty);
      dirty.clear();
      return api('student', { action: 'save', code: acct.code, lessons }, { keepalive: keepalive === true })
        .then(() => setStatus(dirty.size ? 'saving' : 'saved'))
        .catch((e) => {
          if (e.code === 'bad_code') return forget('Твій код більше не дійсний. Попроси новий у вчителя.');
          sent.forEach((s) => dirty.add(s));
          setStatus('offline');
          clearTimeout(retryTimer);
          retryTimer = setTimeout(flush, 20000);
        });
    }
    window.addEventListener('pagehide', () => flush(true));
    document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && flush(true));
    window.addEventListener('online', () => (synced ? flush() : syncAll()));

    /*
     * Merge server and this browser, per lesson:
     *  - server changed later (or nothing real here) -> take the server copy;
     *  - this browser changed later -> union of both (exercises missing here are kept from the server), push it.
     */
    async function syncAll() {
      if (!acct || syncing) return;
      syncing = true;
      setStatus('saving');
      try {
        const r = await api('student', { action: 'load', code: acct.code });
        if (r.name && r.name !== acct.name) {
          acct.name = r.name;
          orig.set.call(S, '_app', 'student', acct);
          paintFoot();
        }
        const server = r.lessons || {};
        const m = meta();
        let changedLocal = false;
        const push = {};
        const ids = new Set(Object.keys(server).concat(localScopes()));
        ids.forEach((id) => {
          const local = snapshot(id);
          const realLocal = Object.keys(local).some((n) => n !== '_summary');
          const sv = server[id];
          const st = (sv && sv.t) || 0;
          const lt = realLocal ? m[id] || 0 : 0;
          if (sv && realLocal && !m[id]) {
            // work done here before accounts existed (age unknown): keep both, server wins on the same exercise
            const merged = Object.assign({}, local, sv.d || {});
            Object.keys(merged).forEach((n) => orig.set.call(S, id, n, merged[n]));
            m[id] = st;
            push[id] = { d: merged, t: st };
            changedLocal = true;
          } else if (sv && lt <= st) {
            if (lt === st && realLocal) return; // already in sync
            orig.names.call(S, id).forEach((n) => !SKIP[n] && orig.del.call(S, id, n));
            Object.keys(sv.d || {}).forEach((n) => orig.set.call(S, id, n, sv.d[n]));
            m[id] = st;
            changedLocal = true;
          } else if (realLocal) {
            const merged = Object.assign({}, (sv && sv.d) || {}, local);
            Object.keys(merged).forEach((n) => {
              if (!(n in local)) {
                orig.set.call(S, id, n, merged[n]);
                changedLocal = true;
              }
            });
            m[id] = lt || Date.now();
            push[id] = { d: merged, t: m[id] };
          }
        });
        setMeta(m);
        dirty.clear(); // everything known so far is covered by this merge
        if (Object.keys(push).length) await api('student', { action: 'save', code: acct.code, lessons: push });
        synced = true;
        setStatus('saved');
        if (changedLocal) rerender();
        flush(); // changes made while merging
      } catch (e) {
        if (e.code === 'bad_code') forget('Твій код більше не дійсний. Попроси новий у вчителя.');
        else {
          setStatus('offline');
          clearTimeout(retryTimer);
          retryTimer = setTimeout(syncAll, 20000);
        }
      } finally {
        syncing = false;
      }
    }

    function forget(msg) {
      acct = null;
      synced = false;
      dirty.clear();
      orig.del.call(S, '_app', 'student');
      paintFoot();
      if (msg) ENG.toast(msg, 'bad');
    }

    /* ---------- account block at the top of the sidebar ---------- */
    let foot = null;
    const brand = document.getElementById('brandHome');
    if (brand) {
      foot = h('div', { class: 'es-account' });
      brand.insertAdjacentElement('afterend', foot);
    }
    const statusEl = h('span', { class: 'es-status' });
    function setStatus(s) {
      status = s;
      statusEl.className = 'es-status ' + s;
      statusEl.textContent = s === 'saving' ? 'Зберігаю…' : s === 'offline' ? 'Офлайн — збережу пізніше' : s === 'saved' ? '✓ Збережено' : '';
    }
    function paintFoot() {
      if (!foot) return;
      foot.classList.toggle('in', !!acct);
      if (acct) {
        foot.replaceChildren(
          h('div', { class: 'es-user' }, h('span', { class: 'es-avatar', 'aria-hidden': 'true' }, (acct.name || '?').trim().charAt(0).toUpperCase()), h('div', { class: 'es-user-text' }, h('b', null, acct.name || 'Учень'), statusEl)),
          h('button', { class: 'es-link', type: 'button', onclick: logout }, 'Вийти')
        );
        setStatus(status);
      } else {
        foot.replaceChildren(h('button', { class: 'btn btn-soft sm es-login-btn', type: 'button', onclick: openLogin }, '🔑 Увійти з кодом від вчителя'));
      }
    }

    async function logout() {
      const res = await ENG.confirm({ title: 'Вийти з акаунта?', text: 'Твої відповіді залишаться і в цьому браузері, і у вчителя. Щоб знову зберігати для вчителя, просто введи код ще раз.', okText: 'Вийти' });
      if (!res.ok) return;
      await flush();
      forget();
      ENG.toast('Ти вийшов(-ла) з акаунта');
    }

    function openLogin() {
      const root = document.getElementById('modal');
      const input = h('input', { class: 'es-code-input', type: 'text', placeholder: 'XXXX-XXXX', maxlength: '12', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', 'aria-label': 'Код' });
      const err = h('p', { class: 'es-err', role: 'alert' });
      const ok = h('button', { class: 'btn btn-primary', type: 'submit' }, 'Увійти');
      const close = () => {
        root.classList.remove('open');
        root.replaceChildren();
        document.removeEventListener('keydown', onKey);
      };
      const onKey = (e) => e.key === 'Escape' && close();
      async function submit(e) {
        e.preventDefault();
        const code = input.value.trim();
        if (code.replace(/[^a-z0-9]/gi, '').length !== 8) {
          err.textContent = 'Код складається з 8 символів, напр. AB3K-7MPQ';
          return;
        }
        ok.disabled = true;
        err.textContent = '';
        try {
          const r = await api('student', { action: 'login', code });
          acct = { code: r.code, name: r.name };
          synced = false;
          orig.set.call(S, '_app', 'student', acct);
          close();
          document.body.classList.remove('nav-open');
          paintFoot();
          ENG.toast('Привіт, ' + (r.name || '') + '! Тепер вчитель бачитиме твої відповіді 👋', 'ok');
          syncAll();
        } catch (e2) {
          err.textContent = ENG.apiErrorText(e2);
          ok.disabled = false;
        }
      }
      const box = h(
        'form',
        { class: 'modal-box es-login', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Вхід з кодом', onsubmit: submit },
        h('h3', null, 'Вхід з кодом'),
        h('p', null, 'Введи код, який тобі дав вчитель. Після входу твої відповіді в уроках будуть зберігатися, і вчитель зможе їх переглянути.'),
        input,
        err,
        h('div', { class: 'modal-actions' }, h('button', { class: 'btn btn-ghost', type: 'button', onclick: close }, 'Скасувати'), ok)
      );
      root.replaceChildren(h('div', { class: 'modal-backdrop', onclick: close }), box);
      root.classList.add('open');
      document.addEventListener('keydown', onKey);
      input.focus();
    }

    ENG.cloud = { mode: 'student', flush, sync: syncAll, account: () => acct };
    paintFoot();
    if (acct) afterInit(syncAll);
  }
})();
