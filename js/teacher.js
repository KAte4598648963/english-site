/* Teacher cabinet (teacher.html): password, students & codes, progress, links to view a student's lessons. */
(function () {
  'use strict';
  const ENG = window.ENG;
  const h = ENG.h;
  const KEY = 'es-teacher-key';
  const app = document.getElementById('app');
  const top = document.getElementById('topActions');

  let key = localStorage.getItem(KEY) || '';
  let students = [];
  let openCode = null;
  let justAdded = null;

  const call = (action, extra) => ENG.api('teacher', Object.assign({ action }, extra || {}), { teacherKey: key });

  /* ---------- lesson registry lookup ---------- */
  const lessonInfo = {};
  const order = [];
  (ENG.registry || []).forEach((level) =>
    level.modules.forEach((mod) =>
      mod.lessons.forEach((entry) => {
        lessonInfo[entry.id] = { level, mod, entry, href: '#/' + level.id + '/' + mod.id + '/' + entry.slug };
        order.push(entry.id);
      })
    )
  );
  const rank = (id) => {
    const i = order.indexOf(id);
    return i < 0 ? 1e6 : i;
  };

  /* ---------- formatting ---------- */
  const fmtTime = new Intl.DateTimeFormat('uk-UA', { hour: '2-digit', minute: '2-digit' });
  const fmtDay = new Intl.DateTimeFormat('uk-UA', { day: 'numeric', month: 'short' });
  const fmtDayYear = new Intl.DateTimeFormat('uk-UA', { day: 'numeric', month: 'short', year: 'numeric' });
  function when(t) {
    if (!t) return '';
    const d = new Date(t);
    const now = new Date();
    const day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
    const diff = Math.round((day(now) - day(d)) / 864e5);
    if (diff === 0) return 'сьогодні, ' + fmtTime.format(d);
    if (diff === 1) return 'вчора, ' + fmtTime.format(d);
    return (d.getFullYear() === now.getFullYear() ? fmtDay : fmtDayYear).format(d) + ', ' + fmtTime.format(d);
  }
  const initial = (n) => (n || '?').trim().charAt(0).toUpperCase();
  const siteUrl = () => location.origin + location.pathname.replace(/teacher\.html$/, '');
  const viewUrl = (code, href) => siteUrl() + '?view=' + encodeURIComponent(code) + (href || '#/');

  function message(st) {
    return (
      'Привіт, ' + st.name + '! 👋\n' +
      'Ось твій код для English Studio: ' + st.code + '\n\n' +
      '1) Відкрий ' + siteUrl() + '\n' +
      '2) Унизу меню зліва (на телефоні — кнопка ☰) натисни «Увійти з кодом від вчителя»\n' +
      '3) Введи код — і твої відповіді в уроках зберігатимуться, а я зможу їх переглянути.'
    );
  }
  async function copy(text, what) {
    const ok = await ENG.copy(text);
    ENG.toast(ok ? what + ' скопійовано' : 'Не вдалося скопіювати', ok ? 'ok' : 'bad');
  }

  /* ---------- screens ---------- */
  function setTop(...nodes) {
    top.replaceChildren(...nodes);
  }

  function showError(e, where) {
    const text = ENG.apiErrorText(e);
    let help = null;
    if (e.code === 'no_storage' || e.code === 'no_teacher_password' || e.code === 'no_api') {
      help = h(
        'div',
        { class: 't-help' },
        h('b', null, 'Що зробити у Vercel:'),
        h(
          'ol',
          null,
          h('li', null, 'Проєкт сайту → Storage → Create Database → Upstash for Redis (Free) → Connect to project.'),
          h('li', null, 'Settings → Environment Variables → додати TEACHER_PASSWORD (твій пароль).'),
          h('li', null, 'Deployments → останній деплой → Redeploy.')
        )
      );
    }
    where.replaceChildren(...[h('p', { class: 'es-err' }, text), help].filter(Boolean));
  }

  function screenLogin() {
    setTop(h('a', { class: 'btn btn-ghost sm', href: './' }, '← На сайт'));
    const input = h('input', { class: 't-input', type: 'password', placeholder: 'Пароль вчителя', autocomplete: 'current-password', 'aria-label': 'Пароль' });
    const msg = h('div');
    const btn = h('button', { class: 'btn btn-primary', type: 'submit' }, 'Увійти');
    const form = h(
      'form',
      {
        class: 't-card t-login',
        onsubmit: async (e) => {
          e.preventDefault();
          if (!input.value) return;
          btn.disabled = true;
          msg.replaceChildren();
          key = input.value;
          try {
            await call('check');
            localStorage.setItem(KEY, key);
            loadMain();
          } catch (err) {
            showError(err, msg);
            btn.disabled = false;
          }
        }
      },
      h('div', { class: 't-login-ico', 'aria-hidden': 'true' }, '🎓'),
      h('h1', null, 'Кабінет вчителя'),
      h('p', { class: 'muted' }, 'Тут ти створюєш коди для учнів і переглядаєш, що вони заповнили в уроках.'),
      input,
      msg,
      btn
    );
    app.replaceChildren(form);
    input.focus();
  }

  async function loadMain(keepScroll) {
    const y = window.scrollY;
    if (!students.length) app.replaceChildren(h('div', { class: 'loading' }, h('span', { class: 'spinner' }), 'Завантажую учнів…'));
    try {
      const r = await call('list');
      students = r.students || [];
      renderMain();
      if (keepScroll) window.scrollTo(0, y);
    } catch (e) {
      if (e.code === 'bad_password') {
        localStorage.removeItem(KEY);
        key = '';
        ENG.toast('Пароль змінився — увійди ще раз', 'bad');
        return screenLogin();
      }
      const box = h('div', { class: 't-card' });
      showError(e, box);
      app.replaceChildren(box, h('button', { class: 'btn btn-ghost', onclick: () => loadMain() }, 'Спробувати ще'));
    }
  }

  function renderMain() {
    setTop(
      h('button', { class: 'btn btn-ghost sm', type: 'button', onclick: () => loadMain(true) }, ENG.icon('reset'), 'Оновити'),
      h(
        'button',
        {
          class: 'btn btn-ghost sm',
          type: 'button',
          onclick: () => {
            localStorage.removeItem(KEY);
            key = '';
            students = [];
            screenLogin();
          }
        },
        'Вийти'
      )
    );
    app.replaceChildren(...[addCard(), justAdded ? addedCard(justAdded) : null, listBlock()].filter(Boolean));
  }

  function addCard() {
    const input = h('input', { class: 't-input', type: 'text', placeholder: 'Ім’я учня, напр. Олена', maxlength: '60', 'aria-label': 'Ім’я учня' });
    const btn = h('button', { class: 'btn btn-primary', type: 'submit' }, '+ Створити код');
    return h(
      'form',
      {
        class: 't-card t-add',
        onsubmit: async (e) => {
          e.preventDefault();
          const name = input.value.trim();
          if (!name) return input.focus();
          btn.disabled = true;
          try {
            const r = await call('add', { name });
            justAdded = r;
            openCode = null;
            await loadMain();
          } catch (err) {
            ENG.toast(ENG.apiErrorText(err), 'bad');
            btn.disabled = false;
          }
        }
      },
      h('h2', null, 'Новий учень'),
      h('div', { class: 't-add-row' }, input, btn)
    );
  }

  function addedCard(st) {
    return h(
      'div',
      { class: 't-card t-added' },
      h('div', { class: 't-added-head' }, h('span', null, 'Код для ', h('b', null, st.name), ':'), h('button', { class: 'icon-btn sm', type: 'button', 'aria-label': 'Закрити', onclick: () => ((justAdded = null), renderMain()) }, ENG.icon('x'))),
      h('div', { class: 't-code-big' }, st.code),
      h(
        'div',
        { class: 't-actions' },
        h('button', { class: 'btn btn-primary sm', type: 'button', onclick: () => copy(message(st), 'Повідомлення') }, 'Скопіювати повідомлення для учня'),
        h('button', { class: 'btn btn-ghost sm', type: 'button', onclick: () => copy(st.code, 'Код') }, 'Тільки код')
      )
    );
  }

  function listBlock() {
    if (!students.length)
      return h('div', { class: 't-empty' }, h('div', { class: 'big-emoji' }, '🌱'), h('p', null, 'Учнів поки немає. Створи перший код вище — і надішли його учню.'));
    return h(
      'section',
      { class: 't-list' },
      h('h2', null, 'Учні ', h('span', { class: 'muted' }, '· ' + students.length)),
      students.map(studentRow)
    );
  }

  function studentRow(st) {
    const ids = Object.keys(st.lessons || {});
    const open = openCode === st.code;
    const row = h(
      'button',
      { class: 't-row' + (open ? ' open' : ''), type: 'button', 'aria-expanded': String(open), onclick: () => ((openCode = open ? null : st.code), renderMain()) },
      h('span', { class: 'es-avatar' }, initial(st.name)),
      h('span', { class: 't-row-main' }, h('b', null, st.name), h('span', { class: 'muted small' }, st.last ? 'Остання активність: ' + when(st.last) : 'Ще не заходив(-ла) з кодом')),
      h('span', { class: 't-row-meta' }, ids.length ? ids.length + ' ' + plural(ids.length, 'урок', 'уроки', 'уроків') : '—'),
      ENG.icon('down', 't-chev')
    );
    return h('div', { class: 't-student' + (open ? ' open' : '') }, row, open ? detail(st, ids) : null);
  }

  function plural(n, one, few, many) {
    const m10 = n % 10;
    const m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
    return many;
  }

  function detail(st, ids) {
    ids.sort((a, b) => rank(a) - rank(b));
    const lessons = ids.length
      ? h(
          'ul',
          { class: 't-lessons' },
          ids.map((id) => {
            const info = lessonInfo[id];
            const l = st.lessons[id];
            const pct = l.total ? Math.round((l.done / l.total) * 100) : 0;
            return h(
              'li',
              null,
              h(
                'a',
                { class: 't-lesson', href: viewUrl(st.code, info && info.href), target: '_blank', rel: 'noopener' },
                info ? h('span', { class: 'lvl-badge lvl-' + info.level.id }, info.level.name) : null,
                h(
                  'span',
                  { class: 't-lesson-main' },
                  h('b', null, info ? info.entry.title : id),
                  h('span', { class: 'muted small' }, (info ? (info.mod.num ? 'Module ' + info.mod.num + ' · ' : '') + info.mod.title + ' · ' : '') + when(l.t))
                ),
                h('span', { class: 't-progress' }, h('span', { class: 't-bar' }, h('span', { style: { width: pct + '%' } })), h('span', { class: 'small' }, l.done + '/' + (l.total || '?'))),
                h('span', { class: 't-open' }, 'Переглянути', ENG.icon('right'))
              )
            );
          })
        )
      : h('p', { class: 'muted t-none' }, 'Ще немає збережених відповідей. Вони з’являться, щойно учень увійде з кодом і почне урок.');

    return h(
      'div',
      { class: 't-detail' },
      h(
        'div',
        { class: 't-code-line' },
        h('span', { class: 'muted small' }, 'Код:'),
        h('code', { class: 't-code' }, st.code),
        h('button', { class: 'btn btn-ghost sm', type: 'button', onclick: () => copy(message(st), 'Повідомлення') }, 'Скопіювати повідомлення'),
        h('a', { class: 'btn btn-soft sm', href: viewUrl(st.code), target: '_blank', rel: 'noopener' }, 'Відкрити сайт очима учня')
      ),
      lessons,
      h(
        'div',
        { class: 't-danger' },
        h('button', { class: 'es-link', type: 'button', onclick: () => rename(st) }, 'Змінити ім’я'),
        h('button', { class: 'es-link danger', type: 'button', onclick: () => remove(st) }, 'Видалити учня')
      )
    );
  }

  async function rename(st) {
    const name = prompt('Нове ім’я для ' + st.name, st.name);
    if (!name || !name.trim() || name.trim() === st.name) return;
    try {
      await call('rename', { code: st.code, name: name.trim() });
      loadMain(true);
    } catch (e) {
      ENG.toast(ENG.apiErrorText(e), 'bad');
    }
  }

  async function remove(st) {
    const res = await ENG.confirm({ title: 'Видалити ' + st.name + '?', text: 'Код перестане працювати, а всі збережені відповіді цього учня буде видалено назавжди.', okText: 'Видалити', danger: true });
    if (!res.ok) return;
    try {
      await call('remove', { code: st.code });
      if (justAdded && justAdded.code === st.code) justAdded = null;
      openCode = null;
      ENG.toast('Учня видалено');
      loadMain(true);
    } catch (e) {
      ENG.toast(ENG.apiErrorText(e), 'bad');
    }
  }

  // refresh when coming back to the tab
  document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && key && students.length && loadMain(true));

  if (key) loadMain();
  else screenLogin();
})();
