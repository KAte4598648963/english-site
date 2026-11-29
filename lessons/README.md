# Як додати урок

1. Створи файл `lessons/<level>/<lesson-id>.js` (зразок: `b1/b1-m1-l1.js`), що викликає `ENG.registerLesson({ id, title, subtitle, sections, glossary })`.
2. Додай **один рядок** у `lessons/index.js` у масив `lessons` потрібного модуля:
   `{ id: 'b1-m1-l2', slug: 'lesson-2', title: '…', ua: '…', file: 'lessons/b1/b1-m1-l2.js' }`

## Правила ID
- `id` уроку та `id` кожної вправи — **постійні**. Не перейменовуй і не перевикористовуй їх: прогрес зберігається як `eng:<lessonId>:<exerciseId>`.
- ID вправи не може починатися з `_` (зарезервовано: `_notes`, `_vocab`, `_pos`, `_timer`, `_summary`).
- Нові вправи додавай з новими ID: старий прогрес лишається.

## Розділи
`sections: [{ id: 'reading' | 'vocabulary' | 'grammar' | 'listening' | 'writing' | 'speaking', title, exercises: [...] }]`

## Типи вправ
Спільні поля: `id`, `type`, `title`, `instructions`, опційно `passage: { title, text }` (текст для читання), `audio: { title, lines: [{ who, text }] }` (озвучення браузером) та `video: { youtube: 'VIDEO_ID', title, start?, end? }` (вбудоване відео YouTube над вправою; `start`/`end` — у секундах) або `video: { src: 'media/…/file.mp4', poster?, title, start?, end? }` — власний файл; з `start`/`end` грає лише фрагмент і сам зупиняється на `end`. Також `dice: { results: [{ n: [1, 2], text: '…' }, …] }` — кубик, на який натискають; число показує відповідний текст (зразок — `a1/a1-m8-l1.js`, вправа `speak-roulette`). Зразок відео-уроку — `a1/a1-m7-l1.js`. `passage` може бути й масивом `[{ title, text }, { title, text }]` — кілька текстів один під одним (зразок — `a1/a1-m7-l2.js`). `resultUnit: 'phrases'` — слово після рахунку в результаті («5 / 5 phrases»). Також `note: '<html>'` — коротка шпаргалка (таблиця, підказка) зверху над вправою, у стилі правила. Також `images: [{ src: 'media/…/pic.jpg', caption: 'A — A POSTER', alt: 'текст на картинці' }]` — ряд картинок поруч (на телефоні гортаються вбік), натиск відкриває на весь екран; файли клади в `media/<level>/…` (зразок — `a1/a1-m9-l1.js`, вправа `read-match`).

| type | поля |
|---|---|
| `video` | крок «просто подивись»: `video`, опційно `notice: ['на що звернути увагу']`, `button` |
| `rule` | `html` — теорія (таблиці, `.ex-line`, `.tip`, `<mark>`) |
| `choice` | `items: [{ id, q, options: [], answer: <index>, explain?, say?, video? }]`, опційно `instant: true` — кожен пункт одразу показує правильно / неправильно після кліку (без кнопки «Перевірити»); опції показуються в заданому порядку; `say: 'text'` — кнопка озвучення біля питання (аудіювання); `video: { youtube, start, end }` — свій кліп для пункту (напр. «пауза: що далі?») |
| `truefalse` | `items: [{ id, s, answer: true/false, explain? }]` |
| `gap` | `items: [{ id, text: 'I {{went|did go}} home.', hint? }]` — у `{{…}}` правильні варіанти через `|` |
| `dragdrop` | `items` як у `gap` + `distractors: []` (зайві слова) |
| `match` | `pairs: [['journey', 'подорож'], …]`, опційно `rightOrder: [2, 4, 0, 3, 1]` — фіксований порядок правої колонки (індекси пар) замість перемішування |
| `order` | `items: [{ id, prompt, answer: 'Full sentence.', extra?: ['зайве'] }]` |
| `flashcards` | `cards: [{ front, back, ipa?, example? }]` |
| `sort` | `columns: [{ title, ua?, items: ['word', …] }, …]` — розкласти слова по 2–3 колонках |
| `dictation` | `items: [{ id, text }]` |
| `writing` | `prompt, minWords, maxWords, phrases[], checklist[], model` |
| `speaking` | `tasks: [{ id, q, tips?, model? }], phrases[]`, опційно `checklist: ['Come in!', …]` — чекбокси, які відмічає викладач (зберігаються з прогресом), і `teacherNote: '…'` — підказка, видима лише в Teacher mode. Або `groups: [{ title?, questions: ['…' \| { q, model }] }]` замість `tasks` — просто нумерований список питань без полів для відповіді, одна кнопка «Готово»; `model` видно лише в Teacher mode |
| `videoquiz` | `player: { src, poster?, title?, start?, end? }` (власний файл), `items: [{ id, at: <секунди>, q, options: [], answer, explain? }]` — одне відео, яке саме зупиняється на `at` і ставить питання; після відповіді продовжує з того ж місця; перемотати повз питання без відповіді не можна (зразок — `a1/a1-m7-l2.js`, `flat-pause`) |
| `vanish` | `items: [{ id, text: 'Come in!', alts?: ['…'] }]` — «фраза, що зникає»: кожне «Далі» ховає одне слово; коли зникли всі, учень пише фразу повністю (регістр і кінцева пунктуація не враховуються; скорочення ’s — додай у `alts`) |

У рядках JS у одинарних лапках використовуй типографський апостроф `’` (I’ve) — порівняння відповідей його розуміє.

`glossary: { 'word': 'переклад', 'set off': 'вирушати' }` — для перекладача (A1–B2); закінчення -s/-ed/-ing знаходяться автоматично.

## Формули в граматиці (обов’язково в кожному `rule`)
Розділ «Як утворюються: формули» з таблицею `ftable` (+ / − / ? / Wh-? / короткі відповіді) і прикладами. Розмітка:

```html
<p class="formula-legend"><span class="f-s">Підмет</span> … <span class="f-aux">Допоміжне</span> … <span class="f-v">Дієслово</span> … <span class="f-neg">not</span></p>
<div class="table-wrap"><table class="ftable">
  <tr><th>Форма</th><th>Формула</th><th>Приклади</th></tr>
  <tr><td><b>+</b> he / she / it</td>
      <td><div class="formula"><span class="f-s">Підмет</span><span class="f-op">+</span><span class="f-v">V1 + s / es</span></div></td>
      <td>She <b>works</b> online.</td></tr>
</table></div>
```
Еталон — `lessons/a2/a2-m1-l1.js`.
