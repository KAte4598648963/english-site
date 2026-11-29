/*
 * Exercise types. Each type: render(ex, api) -> { el, check?, ready?, noRetry? }
 *   api.state   — persistent object for this exercise (saved under eng:<lessonId>:<ex.id>)
 *   api.save()  — persist api.state
 *   api.finish(score, total) — mark exercise as completed (used by self-completing types)
 * Types with check(): the lesson frame shows a «Перевірити» button, sets state.checked
 * and calls check() which paints right/wrong marks and returns { score, total }.
 * Elements with class "t-hint" / "t-correct" are revealed in Teacher mode.
 */
(function () {
  'use strict';
  const ENG = window.ENG;
  const h = ENG.h;
  const T = ENG.types;

  const keyOf = (item, i) => (item && item.id) || String(i);
  const LETTERS = 'ABCDEFGH';

  function parseGaps(text) {
    const parts = [];
    const re = /\{\{(.+?)\}\}/g;
    let last = 0;
    let m;
    while ((m = re.exec(text))) {
      if (m.index > last) parts.push({ t: text.slice(last, m.index) });
      parts.push({ gap: m[1].split('|').map((s) => s.trim()) });
      last = re.lastIndex;
    }
    if (last < text.length) parts.push({ t: text.slice(last) });
    return parts;
  }

  function speakBtn(text, label) {
    return h(
      'button',
      {
        class: 'icon-btn sm',
        type: 'button',
        title: label || 'Прослухати',
        'aria-label': label || 'Прослухати',
        onclick: (e) => {
          e.stopPropagation();
          if (!ENG.speech.speak(text)) ENG.toast('Браузер не підтримує озвучення');
        }
      },
      ENG.icon('volume')
    );
  }

  /* ---------------- Rule (grammar theory card) ---------------- */
  T.rule = {
    render(ex, api) {
      const st = api.state;
      const btn = h(
        'button',
        {
          class: 'btn btn-primary',
          type: 'button',
          onclick: (e) => {
            e.currentTarget.parentNode.remove();
            api.finish(1, 1);
          }
        },
        ENG.icon('check'),
        'Зрозуміло'
      );
      const el = h('div', { class: 'ex-rule' }, h('div', { class: 'rule-body', html: ex.html || '' }), st.done ? null : h('div', { class: 'rule-actions' }, btn));
      return { el, noRetry: true };
    }
  };

  /* ---------------- Video watch step (video itself comes from ex.video) ----------------
   * fields: notice?: ['What to look for…'], button?: 'text' */
  T.video = {
    render(ex, api) {
      const st = api.state;
      const btn = h(
        'button',
        {
          class: 'btn btn-primary',
          type: 'button',
          onclick: (e) => {
            e.currentTarget.parentNode.remove();
            api.finish(1, 1);
          }
        },
        ENG.icon('check'),
        ex.button || 'Я подивився(-лась)!'
      );
      const notice = ex.notice && ex.notice.length ? h('ul', { class: 'video-notice' }, ex.notice.map((n) => h('li', null, n))) : null;
      const el = h('div', { class: 'ex-rule ex-video' }, notice, st.done ? null : h('div', { class: 'rule-actions' }, btn));
      return { el, noRetry: true };
    }
  };

  /* ---------------- Multiple choice ---------------- */
  T.choice = {
    render(ex, api) {
      const st = api.state;
      st.answers = st.answers || {};
      const blocks = ex.items.map((item, i) => {
        const k = keyOf(item, i);
        const opts = item.options.map((o, oi) =>
          h(
            'button',
            {
              class: 'opt' + (oi === item.answer ? ' t-correct' : ''),
              type: 'button',
              onclick: () => {
                if (st.checked) return;
                if (ex.instant && st.answers[k] != null) return; // instant mode: one try per item
                st.answers[k] = oi;
                api.save();
                paint();
                if (ex.instant && blocks.every((b) => st.answers[b.k] != null)) {
                  st.checked = true;
                  api.finish(blocks.filter((b) => st.answers[b.k] === b.item.answer).length, blocks.length);
                }
              }
            },
            h('span', { class: 'opt-letter' }, LETTERS[oi]),
            h('span', { class: 'opt-text' }, o)
          )
        );
        const explain = item.explain ? h('div', { class: 'explain' }, ENG.icon('sparkle'), h('span', null, item.explain)) : null;
        const el = h(
          'div',
          { class: 'q-block' },
          h('div', { class: 'q-text' }, h('span', { class: 'q-num' }, i + 1), h('span', null, item.q), item.say ? speakBtn(item.say, 'Прослухати') : null),
          item.video && ENG.renderVideo ? h('div', { class: 'q-clip' }, ENG.renderVideo(item.video)) : null,
          h('div', { class: 'opts' + (item.options.length <= 3 && item.options.every((o) => o.length < 26) ? ' opts-row' : '') }, opts),
          explain
        );
        return { item, k, opts, el, explain };
      });
      function paint() {
        blocks.forEach((b) => {
          // instant mode (ex.instant): each item shows right / wrong as soon as it is answered
          const shown = !!st.checked || (!!ex.instant && st.answers[b.k] != null);
          b.opts.forEach((o, oi) => {
            const chosen = st.answers[b.k] === oi;
            o.classList.toggle('selected', chosen);
            o.classList.toggle('right', shown && oi === b.item.answer);
            o.classList.toggle('wrong', shown && chosen && oi !== b.item.answer);
            o.disabled = shown;
          });
          if (b.explain) b.explain.classList.toggle('shown', shown);
        });
      }
      paint();
      return {
        el: h('div', { class: 'ex-choice' }, blocks.map((b) => b.el)),
        ready: () => blocks.every((b) => st.answers[b.k] != null),
        check: ex.instant
          ? undefined
          : () => {
              paint();
              return { score: blocks.filter((b) => st.answers[b.k] === b.item.answer).length, total: blocks.length };
            }
      };
    }
  };

  /* ---------------- True / False ---------------- */
  T.truefalse = {
    render(ex, api) {
      const items = ex.items.map((it) => ({ id: it.id, q: it.s, options: ['True', 'False'], answer: it.answer ? 0 : 1, explain: it.explain }));
      const r = T.choice.render(Object.assign({}, ex, { items }), api);
      r.el.classList.add('ex-tf');
      return r;
    }
  };

  /* ---------------- Gap fill (typing) ---------------- */
  T.gap = {
    render(ex, api) {
      const st = api.state;
      st.answers = st.answers || {};
      const gaps = [];
      const rows = ex.items.map((item, i) => {
        const k = keyOf(item, i);
        let gi = 0;
        const line = h('div', { class: 'gap-line' }, h('span', { class: 'q-num' }, i + 1));
        const sentence = h('div', { class: 'gap-sentence' });
        parseGaps(item.text).forEach((p) => {
          if (p.t != null) {
            sentence.appendChild(document.createTextNode(p.t));
            return;
          }
          const gk = k + ':' + gi++;
          const width = Math.max(4, ...p.gap.map((a) => a.length)) + 1;
          const input = h('input', {
            class: 'gap-input',
            type: 'text',
            autocomplete: 'off',
            autocapitalize: 'off',
            spellcheck: 'false',
            'aria-label': 'Пропуск',
            style: { width: width + 'ch' },
            value: st.answers[gk] || ''
          });
          input.addEventListener('input', () => {
            st.answers[gk] = input.value;
            api.save();
          });
          input.addEventListener('keydown', (e) => {
            if (e.key !== 'Enter') return;
            e.preventDefault();
            const idx = gaps.findIndex((g) => g.input === input);
            if (gaps[idx + 1]) gaps[idx + 1].input.focus();
          });
          const fix = h('span', { class: 'gap-fix' });
          const wrap = h('span', { class: 'gap-wrap' }, input, h('span', { class: 't-hint' }, p.gap[0]), fix);
          gaps.push({ gk, alts: p.gap, input, fix, wrap });
          sentence.appendChild(wrap);
        });
        line.appendChild(sentence);
        if (item.hint) line.appendChild(h('span', { class: 'gap-hint' }, item.hint));
        return line;
      });
      function paint() {
        gaps.forEach((g) => {
          const ok = ENG.matches(st.answers[g.gk], g.alts);
          g.wrap.classList.toggle('right', !!st.checked && ok);
          g.wrap.classList.toggle('wrong', !!st.checked && !ok);
          g.input.readOnly = !!st.checked;
          g.fix.textContent = st.checked && !ok ? g.alts[0] : '';
        });
      }
      paint();
      return {
        el: h('div', { class: 'ex-gap' }, rows),
        ready: () => gaps.every((g) => (st.answers[g.gk] || '').trim()),
        check() {
          paint();
          return { score: gaps.filter((g) => ENG.matches(st.answers[g.gk], g.alts)).length, total: gaps.length };
        }
      };
    }
  };

  /* ---------------- Drag & drop into gaps (tap also works on phones) ---------------- */
  T.dragdrop = {
    render(ex, api) {
      const st = api.state;
      st.answers = st.answers || {}; // gapKey -> word index
      const gaps = [];
      const sentences = ex.items.map((item, i) => {
        const k = keyOf(item, i);
        let gi = 0;
        const sentence = h('div', { class: 'gap-sentence' });
        parseGaps(item.text).forEach((p) => {
          if (p.t != null) return sentence.appendChild(document.createTextNode(p.t));
          const gk = k + ':' + gi++;
          const drop = h('button', { class: 'drop', type: 'button', 'aria-label': 'Пропуск' });
          const g = { gk, alts: p.gap, drop };
          drop.addEventListener('click', () => onGap(g));
          drop.addEventListener('dragover', (e) => {
            if (st.checked) return;
            e.preventDefault();
            drop.classList.add('over');
          });
          drop.addEventListener('dragleave', () => drop.classList.remove('over'));
          drop.addEventListener('drop', (e) => {
            e.preventDefault();
            drop.classList.remove('over');
            const wi = parseInt(e.dataTransfer.getData('text/plain'), 10);
            if (!isNaN(wi)) place(g, wi);
          });
          gaps.push(g);
          sentence.appendChild(h('span', { class: 'gap-wrap' }, drop, h('span', { class: 't-hint' }, p.gap[0])));
        });
        return h('div', { class: 'gap-line' }, h('span', { class: 'q-num' }, i + 1), sentence);
      });

      const words = ex.bank || gaps.map((g) => g.alts[0]).concat(ex.distractors || []);
      let selected = null;
      const chips = words.map((w, wi) => {
        const c = h('button', { class: 'chip', type: 'button', draggable: 'true' }, w);
        c.addEventListener('click', () => {
          if (st.checked || isUsed(wi)) return;
          selected = selected === wi ? null : wi;
          paint();
        });
        c.addEventListener('dragstart', (e) => {
          if (st.checked || isUsed(wi)) return e.preventDefault();
          e.dataTransfer.setData('text/plain', String(wi));
          e.dataTransfer.effectAllowed = 'move';
        });
        return c;
      });
      const order = ENG.shuffle(
        words.map((_, i) => i),
        ex.id
      );
      const bank = h('div', { class: 'bank' }, order.map((i) => chips[i]));

      function isUsed(wi) {
        return Object.keys(st.answers).some((gk) => st.answers[gk] === wi);
      }
      function onGap(g) {
        if (st.checked) return;
        if (selected != null) place(g, selected);
        else if (st.answers[g.gk] != null) {
          delete st.answers[g.gk];
          api.save();
          paint();
        }
      }
      function place(g, wi) {
        if (st.checked) return;
        Object.keys(st.answers).forEach((gk) => st.answers[gk] === wi && delete st.answers[gk]);
        st.answers[g.gk] = wi;
        selected = null;
        api.save();
        paint();
      }
      function paint() {
        chips.forEach((c, wi) => {
          c.classList.toggle('used', isUsed(wi));
          c.classList.toggle('selected', selected === wi);
          c.disabled = !!st.checked;
        });
        bank.classList.toggle('picking', selected != null);
        gaps.forEach((g) => {
          const wi = st.answers[g.gk];
          const filled = wi != null;
          g.drop.textContent = filled ? words[wi] : '';
          g.drop.classList.toggle('filled', filled);
          g.drop.classList.toggle('target', selected != null);
          const ok = filled && ENG.matches(words[wi], g.alts);
          g.drop.classList.toggle('right', !!st.checked && ok);
          g.drop.classList.toggle('wrong', !!st.checked && !ok);
          if (st.checked && !ok) g.drop.title = 'Правильно: ' + g.alts[0];
        });
      }
      paint();
      return {
        el: h('div', { class: 'ex-dragdrop' }, h('div', { class: 'bank-label' }, 'Перетягни слово або натисни на нього, а потім на пропуск'), bank, h('div', { class: 'ex-gap' }, sentences)),
        ready: () => gaps.every((g) => st.answers[g.gk] != null),
        check() {
          paint();
          return { score: gaps.filter((g) => st.answers[g.gk] != null && ENG.matches(words[st.answers[g.gk]], g.alts)).length, total: gaps.length };
        }
      };
    }
  };

  /* ---------------- Sort into columns (tap a word, then a column; or drag) ---------------- */
  T.sort = {
    render(ex, api) {
      const st = api.state;
      st.answers = st.answers || {}; // word index -> column index
      const words = [];
      ex.columns.forEach((col, ci) => col.items.forEach((w) => words.push({ w, ci })));
      let selected = null;

      const chips = words.map((wd, wi) => {
        const c = h('button', { class: 'chip', type: 'button', draggable: 'true' }, wd.w);
        c.addEventListener('click', (e) => {
          e.stopPropagation();
          if (st.checked) return;
          if (st.answers[wi] != null && selected != null && selected !== wi) {
            st.answers[selected] = st.answers[wi]; // tapped a placed word while holding another → drop into that column
            selected = null;
            api.save();
          } else if (st.answers[wi] != null) {
            delete st.answers[wi];
            selected = null;
            api.save();
          } else selected = selected === wi ? null : wi;
          paint();
        });
        c.addEventListener('dragstart', (e) => {
          if (st.checked) return e.preventDefault();
          e.dataTransfer.setData('text/plain', String(wi));
        });
        return c;
      });
      const order = ENG.shuffle(words.map((_, i) => i), ex.id);
      const bank = h('div', { class: 'bank' });

      const cols = ex.columns.map((col, ci) => {
        const body = h('div', { class: 'sort-body' });
        const el = h('div', { class: 'sort-col' }, h('div', { class: 'sort-title' }, col.title, col.ua ? h('span', { class: 'muted' }, ' · ' + col.ua) : null), body);
        el.addEventListener('click', () => {
          if (st.checked || selected == null) return;
          st.answers[selected] = ci;
          selected = null;
          api.save();
          paint();
        });
        el.addEventListener('dragover', (e) => {
          if (st.checked) return;
          e.preventDefault();
          el.classList.add('over');
        });
        el.addEventListener('dragleave', () => el.classList.remove('over'));
        el.addEventListener('drop', (e) => {
          e.preventDefault();
          el.classList.remove('over');
          const wi = parseInt(e.dataTransfer.getData('text/plain'), 10);
          if (isNaN(wi) || st.checked) return;
          st.answers[wi] = ci;
          selected = null;
          api.save();
          paint();
        });
        return { el, body };
      });

      function paint() {
        bank.innerHTML = '';
        cols.forEach((c) => (c.body.innerHTML = ''));
        order.forEach((wi) => {
          const c = chips[wi];
          const ci = st.answers[wi];
          c.classList.toggle('selected', selected === wi);
          c.classList.remove('right', 'wrong');
          c.title = '';
          if (st.checked && ci != null) {
            const ok = ci === words[wi].ci;
            c.classList.add(ok ? 'right' : 'wrong');
            if (!ok) c.title = 'Правильно: ' + ex.columns[words[wi].ci].title;
          }
          c.disabled = !!st.checked;
          (ci == null ? bank : cols[ci].body).appendChild(c);
        });
        bank.classList.toggle('empty', bank.children.length === 0);
        cols.forEach((c) => c.el.classList.toggle('target', selected != null));
      }
      paint();
      const key = h(
        'div',
        { class: 't-hint sort-key' },
        ex.columns.map((col) => h('div', null, h('b', null, col.title + ': '), col.items.join(', ')))
      );
      return {
        el: h('div', { class: 'ex-sort' }, h('div', { class: 'bank-label' }, 'Натисни на слово, а потім на колонку (або перетягни). Натисни на слово в колонці, щоб повернути його.'), bank, h('div', { class: 'sort-cols' }, cols.map((c) => c.el)), key),
        ready: () => words.every((_, wi) => st.answers[wi] != null),
        check() {
          paint();
          return { score: words.filter((wd, wi) => st.answers[wi] === wd.ci).length, total: words.length };
        }
      };
    }
  };

  /* ---------------- Match pairs (Quizlet-style, instant feedback) ---------------- */
  T.match = {
    render(ex, api) {
      const st = api.state;
      st.matched = st.matched || [];
      st.mistakes = st.mistakes || 0;
      const n = ex.pairs.length;
      let selL = null;
      let selR = null;
      let busy = false;
      const left = ex.pairs.map((p, i) => h('button', { class: 'm-card', type: 'button', onclick: () => pick('L', i) }, p[0]));
      const right = ex.pairs.map((p, i) => h('button', { class: 'm-card', type: 'button', onclick: () => pick('R', i) }, p[1]));
      const rOrder = Array.isArray(ex.rightOrder) && ex.rightOrder.length === n
        ? ex.rightOrder.slice()
        : ENG.shuffle(
            ex.pairs.map((_, i) => i),
            ex.id + ':r'
          );
      const counter = h('div', { class: 'm-counter' });

      function pick(side, i) {
        if (busy || st.matched.indexOf(i) >= 0) return;
        if (side === 'L') selL = selL === i ? null : i;
        else selR = selR === i ? null : i;
        if (selL != null && selR != null) {
          if (selL === selR) {
            st.matched.push(selL);
            [left[selL], right[selR]].forEach((c) => c.classList.add('pop'));
            selL = selR = null;
            api.save();
            paint();
            if (st.matched.length === n) setTimeout(() => api.finish(Math.max(0, n - st.mistakes), n), 350);
            return;
          }
          st.mistakes++;
          api.save();
          const a = left[selL];
          const b = right[selR];
          a.classList.add('shake');
          b.classList.add('shake');
          busy = true;
          setTimeout(() => {
            a.classList.remove('shake');
            b.classList.remove('shake');
            selL = selR = null;
            busy = false;
            paint();
          }, 550);
        }
        paint();
      }
      function paint() {
        left.forEach((c, i) => {
          c.classList.toggle('matched', st.matched.indexOf(i) >= 0);
          c.classList.toggle('selected', selL === i);
        });
        right.forEach((c, i) => {
          c.classList.toggle('matched', st.matched.indexOf(i) >= 0);
          c.classList.toggle('selected', selR === i);
        });
        counter.textContent = 'Знайдено пар: ' + st.matched.length + ' / ' + n + (st.mistakes ? ' · помилок: ' + st.mistakes : '');
      }
      paint();
      const hint = h('div', { class: 't-hint block' }, ex.pairs.map((p) => p[0] + ' — ' + p[1]).join(' · '));
      return {
        el: h('div', { class: 'ex-match' }, counter, h('div', { class: 'm-grid' }, h('div', { class: 'm-col' }, left), h('div', { class: 'm-col' }, rOrder.map((i) => right[i]))), hint)
      };
    }
  };

  /* ---------------- Sentence builder (Duolingo-style word tiles) ---------------- */
  T.order = {
    render(ex, api) {
      const st = api.state;
      st.answers = st.answers || {};
      const rows = ex.items.map((item, i) => {
        const k = keyOf(item, i);
        const tokens = item.answer.split(/\s+/).concat(item.extra || []);
        const order = ENG.shuffle(
          tokens.map((_, ti) => ti),
          ex.id + ':' + k
        );
        if (!Array.isArray(st.answers[k])) st.answers[k] = [];
        const built = h('div', { class: 'build' });
        const pool = h('div', { class: 'pool' });
        const row = h(
          'div',
          { class: 'order-row' },
          h('div', { class: 'order-prompt' }, h('span', { class: 'q-num' }, i + 1), h('span', null, item.prompt || 'Склади речення')),
          built,
          pool,
          h('div', { class: 't-hint block' }, item.answer),
          h('div', { class: 'order-fix' })
        );
        const r = { k, item, tokens, order, built, pool, row };
        return r;
      });
      function paint() {
        rows.forEach((r) => {
          const placed = st.answers[r.k];
          r.built.replaceChildren(
            ...placed.map((ti, pi) =>
              h(
                'button',
                {
                  class: 'tile',
                  type: 'button',
                  disabled: !!st.checked,
                  onclick: () => {
                    placed.splice(pi, 1);
                    api.save();
                    paint();
                  }
                },
                r.tokens[ti]
              )
            )
          );
          if (!placed.length) r.built.appendChild(h('span', { class: 'build-ph' }, 'Натискай на слова нижче'));
          r.pool.replaceChildren(
            ...r.order.map((ti) =>
              placed.indexOf(ti) >= 0
                ? h('span', { class: 'tile ghost' }, r.tokens[ti])
                : h(
                    'button',
                    {
                      class: 'tile',
                      type: 'button',
                      disabled: !!st.checked,
                      onclick: () => {
                        placed.push(ti);
                        api.save();
                        paint();
                      }
                    },
                    r.tokens[ti]
                  )
            )
          );
          const ok = isRight(r);
          r.row.classList.toggle('right', !!st.checked && ok);
          r.row.classList.toggle('wrong', !!st.checked && !ok);
          r.row.querySelector('.order-fix').textContent = st.checked && !ok ? 'Правильно: ' + r.item.answer : '';
        });
      }
      const isRight = (r) => ENG.norm(st.answers[r.k].map((ti) => r.tokens[ti]).join(' ')) === ENG.norm(r.item.answer);
      paint();
      return {
        el: h('div', { class: 'ex-order' }, rows.map((r) => r.row)),
        ready: () => rows.every((r) => st.answers[r.k].length),
        check() {
          paint();
          return { score: rows.filter(isRight).length, total: rows.length };
        }
      };
    }
  };

  /* ---------------- Flashcards ---------------- */
  T.flashcards = {
    render(ex, api) {
      const st = api.state;
      st.known = st.known || [];
      st.idx = st.idx || 0;
      const n = ex.cards.length;
      const wrap = h('div', { class: 'ex-flash' });
      let flipped = false;

      function paint() {
        const queue = ex.cards.map((_, i) => i).filter((i) => st.known.indexOf(i) < 0);
        const bar = h('div', { class: 'progress' }, h('span', { style: { width: (st.known.length / n) * 100 + '%' } }));
        const meta = h('div', { class: 'flash-meta' }, h('span', null, 'Вивчено: ' + st.known.length + ' / ' + n), bar);
        if (!queue.length) {
          wrap.replaceChildren(
            meta,
            h(
              'div',
              { class: 'flash-done' },
              h('div', { class: 'big-emoji' }, '🎉'),
              h('p', null, 'Усі картки вивчено!'),
              h(
                'button',
                {
                  class: 'btn btn-ghost',
                  type: 'button',
                  onclick: () => {
                    st.known = [];
                    st.idx = 0;
                    api.save();
                    paint();
                  }
                },
                ENG.icon('reset'),
                'Пройти ще раз'
              )
            )
          );
          return;
        }
        const ci = queue[st.idx % queue.length];
        const c = ex.cards[ci];
        flipped = false;
        const card = h(
          'div',
          { class: 'flash', tabindex: '0', role: 'button', 'aria-label': 'Перевернути картку' },
          h(
            'div',
            { class: 'flash-inner' },
            h('div', { class: 'flash-face front' }, h('div', { class: 'flash-word' }, c.front), c.ipa ? h('div', { class: 'flash-ipa' }, c.ipa) : null, h('div', { class: 'flash-tap' }, 'натисни, щоб перевернути')),
            h('div', { class: 'flash-face back' }, h('div', { class: 'flash-word' }, c.back), c.example ? h('div', { class: 'flash-ex' }, c.example) : null)
          ),
          h('div', { class: 'flash-speak' }, speakBtn(c.front))
        );
        const flip = () => {
          flipped = !flipped;
          card.classList.toggle('flipped', flipped);
        };
        card.addEventListener('click', flip);
        card.addEventListener('keydown', (e) => {
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            flip();
          }
        });
        wrap.replaceChildren(
          meta,
          card,
          h(
            'div',
            { class: 'flash-actions' },
            h(
              'button',
              {
                class: 'btn btn-soft-warn',
                type: 'button',
                onclick: () => {
                  st.idx++;
                  api.save();
                  paint();
                }
              },
              'Ще вчу'
            ),
            h(
              'button',
              {
                class: 'btn btn-soft-ok',
                type: 'button',
                onclick: () => {
                  st.known.push(ci);
                  api.save();
                  if (st.known.length === n) api.finish(n, n);
                  else paint();
                }
              },
              ENG.icon('check'),
              'Знаю'
            )
          )
        );
      }
      paint();
      return { el: wrap, noRetry: true };
    }
  };

  /* ---------------- Dictation (listen & type) ---------------- */
  T.dictation = {
    render(ex, api) {
      const st = api.state;
      st.answers = st.answers || {};
      const rows = ex.items.map((item, i) => {
        const k = keyOf(item, i);
        const input = h('input', { class: 'dict-input', type: 'text', autocomplete: 'off', spellcheck: 'false', placeholder: 'Напиши, що почув(ла)…', value: st.answers[k] || '' });
        input.addEventListener('input', () => {
          st.answers[k] = input.value;
          api.save();
        });
        const fix = h('div', { class: 'gap-fix block' });
        const row = h(
          'div',
          { class: 'dict-row' },
          h(
            'div',
            { class: 'dict-controls' },
            h('span', { class: 'q-num' }, i + 1),
            h('button', { class: 'btn btn-soft sm', type: 'button', onclick: () => ENG.speech.speak(item.text, { rate: 0.9 }) || ENG.toast('Браузер не підтримує озвучення') }, ENG.icon('play'), 'Слухати'),
            h('button', { class: 'btn btn-ghost sm', type: 'button', title: 'Повільно', onclick: () => ENG.speech.speak(item.text, { rate: 0.6 }) }, ENG.icon('turtle'), 'Повільно')
          ),
          input,
          h('div', { class: 't-hint block' }, item.text),
          fix
        );
        return { k, item, input, row, fix };
      });
      function paint() {
        rows.forEach((r) => {
          const ok = ENG.matches(st.answers[r.k], [r.item.text]);
          r.row.classList.toggle('right', !!st.checked && ok);
          r.row.classList.toggle('wrong', !!st.checked && !ok);
          r.input.readOnly = !!st.checked;
          r.fix.textContent = st.checked && !ok ? r.item.text : '';
        });
      }
      paint();
      return {
        el: h('div', { class: 'ex-dict' }, ENG.speech.supported ? null : h('p', { class: 'warn-note' }, 'Ваш браузер не підтримує озвучення. Увімкніть Teacher mode, щоб побачити речення.'), rows.map((r) => r.row)),
        ready: () => rows.every((r) => (st.answers[r.k] || '').trim()),
        check() {
          paint();
          return { score: rows.filter((r) => ENG.matches(st.answers[r.k], [r.item.text])).length, total: rows.length };
        }
      };
    }
  };

  /* ---------------- Writing ---------------- */
  T.writing = {
    render(ex, api) {
      const st = api.state;
      st.text = st.text || '';
      st.checks = st.checks || {};
      const min = ex.minWords || 0;
      const max = ex.maxWords || 0;
      const ta = h('textarea', { class: 'write-area', rows: '10', placeholder: 'Пиши англійською тут…', spellcheck: 'true', lang: 'en', value: st.text });
      const counter = h('span', { class: 'word-count' });
      const submit = h('button', { class: 'btn btn-primary', type: 'button' }, ENG.icon('check'), st.done ? 'Зберегти зміни' : 'Здати роботу');
      const phrases = (ex.phrases || []).map((p) => h('span', { class: 'phrase' }, p));
      const model = ex.model ? h('details', { class: 'model' + (st.done ? '' : ' t-reveal') }, h('summary', null, 'Зразок відповіді'), h('div', { class: 'model-text' }, ex.model)) : null;

      function update() {
        const wc = ENG.wordCount(ta.value);
        counter.textContent = 'Слів: ' + wc + (min ? ' (потрібно ' + min + (max ? '–' + max : '+') + ')' : '');
        counter.classList.toggle('ok', wc >= min && (!max || wc <= max));
        submit.disabled = wc < min;
        const low = ta.value.toLowerCase();
        phrases.forEach((el, i) => el.classList.toggle('used', low.indexOf(ex.phrases[i].toLowerCase().replace(/[.…]+$/, '')) >= 0));
      }
      ta.addEventListener('input', () => {
        st.text = ta.value;
        api.save();
        update();
      });
      submit.addEventListener('click', () => {
        st.text = ta.value;
        api.finish(1, 1);
        ENG.toast('Роботу збережено ✓', 'ok');
      });
      update();

      const checklist = (ex.checklist || []).map((c, i) => {
        const cb = h('input', { type: 'checkbox' });
        cb.checked = !!st.checks[i];
        cb.addEventListener('change', () => {
          st.checks[i] = cb.checked;
          api.save();
        });
        return h('label', { class: 'check-line' }, cb, h('span', null, c));
      });

      const el = h(
        'div',
        { class: 'ex-writing' },
        h('div', { class: 'task-box' }, h('div', { class: 'task-title' }, 'Завдання'), h('div', { class: 'task-text' }, ex.prompt)),
        phrases.length ? h('div', { class: 'phrases' }, h('div', { class: 'mini-label' }, 'Корисні фрази (підсвітяться, коли використаєш)'), h('div', { class: 'phrase-list' }, phrases)) : null,
        ta,
        h('div', { class: 'write-foot' }, counter, submit),
        checklist.length ? h('div', { class: 'checklist' }, h('div', { class: 'mini-label' }, 'Самоперевірка'), checklist) : null,
        model
      );
      return { el, noRetry: true };
    }
  };

  /* ---------------- Speaking ---------------- */
  T.speaking = {
    render(ex, api) {
      if (Array.isArray(ex.groups)) return T.speaking.renderList(ex, api);
      const st = api.state;
      st.tasks = st.tasks || {};
      const SR = ENG.SpeechRecognition;
      const phrases = ex.phrases || [];
      let active = null;

      const cards = ex.tasks.map((task, i) => {
        const k = keyOf(task, i);
        const ts = (st.tasks[k] = st.tasks[k] || { text: '', done: false });
        const ta = h('textarea', { class: 'speak-notes', rows: '3', placeholder: SR ? 'Тут з’явиться розпізнаний текст (або запиши тези)' : 'Запиши тези своєї відповіді', value: ts.text });
        ta.addEventListener('input', () => {
          ts.text = ta.value;
          api.save();
        });
        const micBtn = SR ? h('button', { class: 'btn btn-soft sm', type: 'button' }, ENG.icon('mic'), 'Говорити') : null;
        if (micBtn) micBtn.addEventListener('click', () => toggleRec(micBtn, ta, ts));
        const doneCb = h('input', { type: 'checkbox' });
        doneCb.checked = ts.done;
        doneCb.addEventListener('change', () => {
          ts.done = doneCb.checked;
          card.classList.toggle('done', ts.done);
          api.save();
          if (ex.tasks.every((t, j) => st.tasks[keyOf(t, j)].done)) api.finish(ex.tasks.length, ex.tasks.length);
        });
        const card = h(
          'div',
          { class: 'speak-card' + (ts.done ? ' done' : '') },
          h('div', { class: 'speak-q' }, h('span', { class: 'q-num' }, i + 1), h('span', null, task.q), speakBtn(task.q, 'Прослухати питання')),
          task.tips ? h('div', { class: 'speak-tips' }, task.tips) : null,
          h('div', { class: 'speak-tools' }, micBtn, h('label', { class: 'check-line inline' }, doneCb, h('span', null, 'Я відповів(ла) вголос'))),
          ta,
          task.model ? h('div', { class: 't-hint block' }, 'Приклад: ' + task.model) : null
        );
        return card;
      });

      /* optional checklist: ex.checklist = ['phrase', …] — ticked by the teacher, saved in state.checklist */
      function checklist() {
        if (!Array.isArray(ex.checklist) || !ex.checklist.length) return null;
        st.checklist = st.checklist || {};
        const count = h('span', { class: 'muted small' });
        const paintCount = () => (count.textContent = Object.keys(st.checklist).filter((k) => st.checklist[k]).length + ' / ' + ex.checklist.length);
        const lines = ex.checklist.map((text, ci) => {
          const cb = h('input', { type: 'checkbox' });
          cb.checked = !!st.checklist[ci];
          const line = h('label', { class: 'check-line' + (cb.checked ? ' on' : '') }, cb, h('span', null, text));
          cb.addEventListener('change', () => {
            st.checklist[ci] = cb.checked;
            line.classList.toggle('on', cb.checked);
            paintCount();
            api.save();
          });
          return line;
        });
        paintCount();
        return h('div', { class: 'speak-checklist' }, h('div', { class: 'mini-label' }, 'Чекліст фраз · ', count), lines);
      }

      function toggleRec(btn, ta, ts) {
        if (active) {
          active.stop();
          return;
        }
        const rec = new SR();
        rec.lang = 'en-US';
        rec.interimResults = false;
        rec.continuous = true;
        rec.onresult = (e) => {
          for (let r = e.resultIndex; r < e.results.length; r++) {
            if (e.results[r].isFinal) ta.value = (ta.value ? ta.value.trim() + ' ' : '') + e.results[r][0].transcript.trim();
          }
          ts.text = ta.value;
          api.save();
        };
        rec.onend = () => {
          active = null;
          btn.classList.remove('rec');
          btn.lastChild.textContent = 'Говорити';
        };
        rec.onerror = (e) => ENG.toast('Мікрофон: ' + e.error);
        try {
          rec.start();
          active = rec;
          btn.classList.add('rec');
          btn.lastChild.textContent = 'Стоп';
        } catch (err) {
          ENG.toast('Не вдалося увімкнути мікрофон');
        }
      }

      const el = h(
        'div',
        { class: 'ex-speaking' },
        phrases.length ? h('div', { class: 'phrases' }, h('div', { class: 'mini-label' }, 'Фрази, які варто використати'), h('div', { class: 'phrase-list' }, phrases.map((p) => h('span', { class: 'phrase' }, p)))) : null,
        checklist(),
        ex.teacherNote ? h('div', { class: 't-hint block' }, 'Для викладача: ' + ex.teacherNote) : null,
        cards,
        SR ? null : h('p', { class: 'muted small' }, 'Розпізнавання мовлення недоступне в цьому браузері — відповідай уголос і познач завдання виконаним.')
      );
      return { el, noRetry: true };
    },

    /* plain mode: ex.groups = [{ title?, questions: ['…' | { q, model }] }] — just a numbered list of questions,
       no answer boxes; one «Готово» button marks it done. `model` is shown only in Teacher mode. */
    renderList(ex, api) {
      const st = api.state;
      const groups = ex.groups.map((g) =>
        h(
          'div',
          { class: 'speak-list-group' },
          g.title ? h('div', { class: 'mini-label' }, g.title) : null,
          h(
            'ol',
            { class: 'speak-list' },
            (g.questions || []).map((q) => {
              const text = typeof q === 'string' ? q : q.q;
              return h('li', null, h('span', null, text), ' ', speakBtn(text, 'Прослухати питання'), typeof q === 'object' && q.model ? h('div', { class: 't-hint block' }, q.model) : null);
            })
          )
        )
      );
      const btn = st.done ? null : h('div', { class: 'rule-actions' }, h('button', { class: 'btn btn-primary', type: 'button', onclick: (e) => { e.currentTarget.parentNode.remove(); api.finish(1, 1); } }, ENG.icon('check'), 'Готово'));
      return { el: h('div', { class: 'ex-speaking ex-speak-list' }, groups, btn), noRetry: true };
    }
  };

  /* ---------------- Disappearing phrase ----------------
   * items: [{ id, text: 'Come in!', alts?: ['Come in'] }]
   * Each «Далі» hides one more word (deterministic random order). When all words are gone,
   * the learner types the whole phrase; it is checked with ENG.matches (case / final punctuation ignored). */
  T.vanish = {
    render(ex, api) {
      const st = api.state;
      st.idx = st.idx || 0;
      st.hidden = st.hidden || {};
      st.typed = st.typed || {};
      st.result = st.result || {};
      const n = ex.items.length;
      const wrap = h('div', { class: 'ex-vanish' });

      function paint() {
        if (st.idx >= n) {
          const good = ex.items.filter((it, i) => st.result[keyOf(it, i)]).length;
          wrap.replaceChildren(
            h('div', { class: 'v-feedback' }, h('p', null, 'Усі фрази пройдено. Правильно написано: ' + good + ' / ' + n + '.')),
            h('div', { class: 'v-actions' }, h('button', { class: 'btn btn-ghost', type: 'button', onclick: () => { st.idx = 0; st.hidden = {}; st.typed = {}; st.result = {}; api.save(); paint(); } }, ENG.icon('reset'), 'Пройти ще раз'))
          );
          return;
        }
        const item = ex.items[st.idx];
        const k = keyOf(item, st.idx);
        const words = item.text.split(/\s+/).filter(Boolean);
        const order = ENG.shuffle(words.map((_, i) => i), ex.id + ':' + k);
        const hiddenN = Math.min(st.hidden[k] || 0, words.length);
        const gone = order.slice(0, hiddenN);
        const all = hiddenN >= words.length;
        const phrase = h('div', { class: 'v-phrase', 'aria-live': 'polite' }, words.map((w, wi) => h('span', { class: 'v-word' + (gone.indexOf(wi) >= 0 ? ' gone' : '') }, w)));
        const meta = h('div', { class: 'v-meta' }, h('span', null, 'Фраза ' + (st.idx + 1) + ' / ' + n), h('span', null, 'Зникло слів: ' + hiddenN + ' / ' + words.length));
        const actions = h('div', { class: 'v-actions' }, speakBtn(item.text, 'Прослухати фразу'));
        const parts = [meta, phrase];
        const nextPhrase = () => { st.idx++; api.save(); if (st.idx >= n) api.finish(ex.items.filter((it, i) => st.result[keyOf(it, i)]).length, n); else paint(); };
        if (!all) {
          actions.appendChild(h('button', { class: 'btn btn-primary', type: 'button', onclick: () => { st.hidden[k] = hiddenN + 1; api.save(); paint(); } }, 'Далі', ENG.icon('right')));
          parts.push(actions);
        } else {
          const checked = st.result[k] != null;
          const input = h('input', { class: 'v-input', type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder: 'Напишіть фразу повністю', 'aria-label': 'Напишіть фразу повністю', value: st.typed[k] || '' });
          input.addEventListener('input', () => { st.typed[k] = input.value; api.save(); });
          const fb = h('div', { class: 'v-feedback' });
          const check = () => {
            if (!(st.typed[k] || '').trim()) return ENG.toast('Спершу напишіть фразу');
            st.result[k] = ENG.matches(st.typed[k], [item.text].concat(item.alts || []));
            api.save();
            paint();
          };
          input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); if (checked) nextPhrase(); else check(); } });
          if (checked) {
            input.readOnly = true;
            input.classList.add(st.result[k] ? 'right' : 'wrong');
            fb.appendChild(h('p', null, st.result[k] ? 'Правильно!' : 'Правильно: ' + item.text));
            actions.appendChild(h('button', { class: 'btn btn-ghost', type: 'button', onclick: () => { st.hidden[k] = 0; delete st.result[k]; st.typed[k] = ''; api.save(); paint(); } }, ENG.icon('reset'), 'Ще раз'));
            actions.appendChild(h('button', { class: 'btn btn-primary', type: 'button', onclick: nextPhrase }, st.idx < n - 1 ? 'Наступна фраза' : 'Завершити', ENG.icon('right')));
          } else {
            actions.appendChild(h('button', { class: 'btn btn-primary', type: 'button', onclick: check }, ENG.icon('check'), 'Перевірити'));
          }
          parts.push(input, h('div', { class: 't-hint block' }, item.text), fb, actions);
        }
        wrap.replaceChildren(...parts);
      }
      paint();
      return { el: wrap };
    }
  };

  /* ---------------- Video quiz: one video that pauses for questions ----------------
   * player: { src, poster?, title?, start?, end? } — own file (media/…); not `video`, so the frame doesn’t add a second player
   * items: [{ id, at: <seconds>, q, options: [], answer: <index>, explain? }] — sorted by `at`
   * The video stops at `at`, shows the question; after the answer it continues by itself from the same moment.
   * Seeking past an unanswered question is not allowed. */
  T.videoquiz = {
    render(ex, api) {
      const st = api.state;
      st.answers = st.answers || {};
      const v = ex.player || {};
      const items = ex.items.slice().sort((a, b) => a.at - b.at);
      const n = items.length;
      const start = Number(v.start) || 0;
      const end = Number(v.end) || 0;
      const vid = h('video', { src: v.src, poster: v.poster || null, controls: true, playsinline: true, preload: 'metadata' });
      const panel = h('div', { class: 'vq-panel', 'aria-live': 'polite' });
      const counter = h('div', { class: 'vq-counter muted small' });
      const history = h('div', { class: 'vq-history' });
      let current = null; // index of the question on screen
      let resumeTimer = null;

      const keyAt = (i) => keyOf(items[i], i);
      const nextOpen = () => items.findIndex((it, i) => st.answers[keyAt(i)] == null);
      const score = () => items.filter((it, i) => st.answers[keyAt(i)] === it.answer).length;

      function block(i, live) {
        const it = items[i];
        const k = keyAt(i);
        const chosen = st.answers[k];
        const done = chosen != null;
        const opts = it.options.map((o, oi) =>
          h(
            'button',
            {
              class: 'opt' + (oi === it.answer ? ' t-correct' : '') + (done && oi === chosen ? ' selected' : '') + (done && oi === it.answer ? ' right' : '') + (done && oi === chosen && oi !== it.answer ? ' wrong' : ''),
              type: 'button',
              disabled: done,
              onclick: () => choose(i, oi)
            },
            h('span', { class: 'opt-letter' }, LETTERS[oi]),
            h('span', { class: 'opt-text' }, o)
          )
        );
        return h(
          'div',
          { class: 'q-block' + (live ? ' vq-live' : '') },
          h('div', { class: 'q-text' }, h('span', { class: 'q-num' }, i + 1), h('span', null, it.q)),
          h('div', { class: 'opts' + (it.options.length <= 3 && it.options.every((o) => o.length < 26) ? ' opts-row' : '') }, opts),
          done && it.explain ? h('div', { class: 'explain shown' }, ENG.icon('sparkle'), h('span', null, it.explain)) : null
        );
      }

      function paint() {
        const answered = items.filter((it, i) => st.answers[keyAt(i)] != null).length;
        counter.textContent = 'Питання: ' + answered + ' / ' + n + (answered ? ' · правильно: ' + score() : '');
        if (current != null) {
          const done = st.answers[keyAt(current)] != null;
          panel.replaceChildren(
            ...[block(current, true), done ? h('div', { class: 'vq-actions' }, h('button', { class: 'btn btn-primary', type: 'button', onclick: resume }, ENG.icon('play'), 'Дивитися далі')) : null].filter(Boolean)
          );
        } else if (nextOpen() < 0) {
          panel.replaceChildren(h('p', { class: 'vq-hint' }, 'Усі питання пройдено. Можна додивитися відео.'));
        } else {
          panel.replaceChildren(h('p', { class: 'vq-hint' }, answered ? 'Натисніть ▶ — відео продовжиться.' : 'Натисніть ▶. Відео зупиниться ' + n + ' рази і поставить питання.'));
        }
        history.replaceChildren(...items.map((it, i) => (i !== current && st.answers[keyAt(i)] != null ? block(i, false) : null)).filter(Boolean));
      }

      function ask(i) {
        current = i;
        vid.pause();
        vid.currentTime = items[i].at;
        paint();
        panel.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }

      function choose(i, oi) {
        const k = keyAt(i);
        if (st.answers[k] != null) return;
        st.answers[k] = oi;
        st.t = items[i].at;
        api.save();
        paint();
        if (nextOpen() < 0) api.finish(score(), n);
        clearTimeout(resumeTimer);
        resumeTimer = setTimeout(resume, oi === items[i].answer ? 1500 : 3500);
      }

      function resume() {
        clearTimeout(resumeTimer);
        if (current == null) return;
        const at = items[current].at;
        current = null;
        paint();
        vid.currentTime = at + 0.05;
        const pr = vid.play();
        if (pr && pr.catch) pr.catch(() => {});
      }

      vid.addEventListener('loadedmetadata', () => {
        const t = Math.max(start, Number(st.t) || 0);
        if (t) vid.currentTime = t;
      });
      vid.addEventListener('timeupdate', () => {
        const ni = nextOpen();
        if (current == null && ni >= 0 && vid.currentTime >= items[ni].at) ask(ni);
        if (end && vid.currentTime >= end) { vid.pause(); vid.currentTime = end; }
      });
      vid.addEventListener('seeking', () => {
        const ni = nextOpen();
        if (ni >= 0 && vid.currentTime > items[ni].at + 0.2) vid.currentTime = items[ni].at;
        if (vid.currentTime < start - 0.3) vid.currentTime = start;
      });
      vid.addEventListener('play', () => {
        if (current != null && st.answers[keyAt(current)] == null) { vid.pause(); return; } // answer first
        if (current != null) { current = null; paint(); }
        if (end && vid.currentTime >= end - 0.05) vid.currentTime = start;
      });

      paint();
      const el = h(
        'div',
        { class: 'ex-videoquiz' },
        h('div', { class: 'passage video-box' }, h('div', { class: 'video-frame' }, vid)),
        counter,
        panel,
        history
      );
      return { el };
    }
  };
})();

