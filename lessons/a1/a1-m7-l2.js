/*
 * A1 · Module 7 · Lesson 2 — Welcome to my flat! (video lesson)
 * Video: “When your mum and dad visit your first flat | My Family - BBC” (YouTube wXFQ-ibAIIM),
 * owner’s screen recording media/a1/my-family-flat.mp4 (4:13). The lesson uses 0:00–1:08.
 * Target: 5 phrases (Come in! / Welcome to my flat! / Here’s the kitchen. / It’s small, but it’s cosy. / Where’s the bathroom?)
 * + there is / there are vs here is / here are. 17 exercises: Video · Speaking · Words and phrases ·
 * Reading (Nick’s story + 6 tasks) · Grammar · Final check.
 * Exercise IDs are PERMANENT.
 *
 * Transcript 0:00–1:30 (burned-in BBC subtitles; speakers checked by picture, context and voice pitch):
 *   0:00 SUSAN (behind the door): Nick? It’s Mummy and Daddy, dear.
 *   0:14 NICK: Welcome to Casa de Nick.
 *   0:26 BEN: Your mother thought she’d just pop over, and check the place out. 0:30 Come on, let’s go.
 *   0:31 NICK: What’s wrong, Mum?
 *   0:33 BEN: Aww. Tears of joy… To see her son doing so well.
 *   0:39 Stop it! / Be strong.
 *   0:40 SUSAN: No, I’m fine. Just overwhelmed at how… lovely your place is.
 *   0:47 NICK: Cool. Well, let me give you the grand tour.
 *   0:53 NICK: This is the kitchen. This is the living room. This is the dining room. This is the master bedroom.
 *   1:04 BEN: So many rooms.
 *   1:07 SUSAN: And where’s the loo? … Oh, dear God.
 *   1:12 NICK: No, Mum. That’s just for the leak in the ceiling. Loo’s through there.
 *   1:17 SUSAN: Of course. I’ll just go and freshen up. Hold on. What are you doing?
 *   1:22 NICK: Well, I’ve only got one bulb, so I have to move it from room to room.
 *   1:26 SUSAN: Never mind. Eugh. I’m fine.
 * Target phrases in the video: “Come in!” and “It’s small, but it’s cosy.” — not in the scene. Close versions:
 *   “Welcome to Casa de Nick.”, “This is the kitchen.”, “And where’s the loo?” — used word for word in ex. 1–2.
 */
(function () {
  const VIDEO_SRC = 'media/a1/my-family-flat.mp4';
  const POSTER = 'media/a1/my-family-flat.jpg';
  const clip = (start, end, title) => ({ src: VIDEO_SRC, poster: POSTER, start, end, title });

  const NICK_TEXT = `Nick is a young man. He has a new flat. He lives alone because he wants to be independent.

His flat is not very nice. It is small and messy. There is a bed, a table and a lamp. The flat is not very comfortable.

One day, Nick’s parents, Ben and Susan, visit him. Susan is surprised. She doesn’t like the flat. She thinks it is very dirty. Ben looks around and makes jokes.

Nick has a problem. He has only one light bulb, so he moves it from one room to another!

Then the landlord comes to the flat. He wants his rent money. Nick has no job now. He worked in a pub, but he lost his job. He also has money problems.

Susan wants Nick to come home with her. She worries about her son. But Ben thinks Nick must learn to be responsible.

In the end, Ben helps Nick with the rent. Nick can stay in his flat. He can learn to live alone and take care of himself.`;

  const NICK = { title: 'Nick’s new flat', text: NICK_TEXT };

  const NEW_WORDS = [
    ['independent', 'незалежний'],
    ['messy', 'неохайний, безладний'],
    ['comfortable', 'комфортний'],
    ['surprised', 'здивований'],
    ['light bulb', 'лампочка'],
    ['worry', 'хвилюватися'],
    ['responsible', 'відповідальний'],
    ['take care of', 'піклуватися про']
  ];

  const TRAP = ['Here’s the kitchen.', 'There’s a kitchen.', 'Where’s the kitchen?', 'Here are the kitchens.'];

  ENG.registerLesson({
    id: 'a1-m7-l2',
    level: 'a1',
    title: 'Welcome to my flat!',
    subtitle: 'Відео-урок · there is / there are · here is / here are',

    sections: [
      {
        id: 'listening',
        title: 'Video',
        exercises: [
          {
            id: 'flat-mute',
            type: 'match',
            title: 'Watch without sound',
            instructions: 'Подивіться перші 30–40 секунд без звуку. Як ви думаєте, хто що каже? З’єднайте персонажа з фразою. Потім увімкніть звук і перевірте.',
            video: clip(0, 42.5, 'My Family: Mum and Dad visit Nick’s flat'),
            pairs: [
              ['Nick (the son)', 'Welcome to Casa de Nick.'],
              ['Ben (Dad)', 'Your mother thought she’d just pop over.'],
              ['Susan (Mum)', 'No, I’m fine.']
            ],
            rightOrder: [2, 0, 1]
          },
          {
            id: 'flat-pause',
            type: 'videoquiz',
            title: 'Pause: what’s next?',
            instructions: 'Відео зупиниться 4 рази. Оберіть, що персонаж скаже далі.',
            player: { src: VIDEO_SRC, poster: POSTER, start: 0, title: 'My Family: Mum and Dad visit Nick’s flat' },
            items: [
              {
                id: 'p1',
                at: 13.8,
                q: 'Nick opens the door to his mum and dad. What does he say?',
                options: ['Where’s the bathroom?', 'Welcome to Casa de Nick.', 'Goodbye! See you soon.'],
                answer: 1
              },
              {
                id: 'p2',
                at: 52.6,
                q: '“Let me give you the grand tour.” Nick starts the tour. What does he say?',
                options: ['Come in!', 'Where’s the bathroom?', 'This is the kitchen.'],
                answer: 2,
                explain: 'Mum and Dad are already inside. Nick is at home, so he knows where the bathroom is.'
              },
              {
                id: 'p3',
                at: 63.8,
                q: 'The flat is very small. Ben makes a joke. What does he say?',
                options: ['So many rooms.', 'Welcome to my flat!', 'Come in!'],
                answer: 0,
                explain: 'Ben is a guest, not the host. “So many rooms” is a joke: the flat is tiny.'
              },
              {
                id: 'p4',
                at: 67.3,
                q: 'Susan is a guest. What does she ask Nick?',
                options: ['Here’s the kitchen.', 'Welcome to my flat!', 'And where’s the loo?'],
                answer: 2,
                explain: 'loo = toilet (British English). In this lesson: Where’s the bathroom?'
              }
            ]
          }
        ]
      },

      {
        id: 'speaking',
        title: 'Speaking',
        exercises: [
          {
            id: 'flat-talk',
            type: 'speaking',
            title: 'Let’s talk',
            instructions: 'Дайте відповідь на питання повними реченнями.',
            groups: [
              {
                title: 'About the video',
                questions: [
                  { q: 'What does Nick’s apartment look like?', model: 'It’s small and messy. It isn’t very comfortable.' },
                  { q: 'What does Susan think about the apartment?', model: 'She doesn’t like it. She thinks it is very dirty.' },
                  { q: 'Why does the landlord come to Nick’s flat?', model: 'He wants his rent money.' },
                  { q: 'Does Nick have a job?', model: 'No, he doesn’t. He lost his job.' },
                  { q: 'Who helps Nick with the rent?', model: 'Ben, his dad, helps him.' }
                ]
              },
              {
                title: 'About you',
                questions: [
                  'Do you live in a house or a flat?',
                  'Do you live alone or with your family?',
                  'How many rooms are there in your home?',
                  'What is your favourite room?',
                  'Do you like your home? Why?',
                  'Would you like to live alone in the future?',
                  'What things do you need in a new apartment?'
                ]
              }
            ]
          }
        ]
      },

      {
        id: 'vocabulary',
        title: 'Words and phrases',
        exercises: [
          {
            id: 'flat-cards',
            type: 'flashcards',
            title: '10 words and 5 phrases',
            instructions: 'Прослухайте слово. Переверніть картку. Натисніть «Знаю» або «Ще вчу».',
            cards: [
              { front: 'flat', ipa: '/flæt/', back: 'квартира', example: 'Welcome to my flat!' },
              { front: 'living room', back: 'вітальня', example: 'There’s a sofa in the living room.' },
              { front: 'bedroom', back: 'спальня', example: 'There’s one bedroom.' },
              { front: 'kitchen', ipa: '/ˈkɪtʃɪn/', back: 'кухня', example: 'Here’s the kitchen.' },
              { front: 'bathroom', back: 'ванна кімната', example: 'Where’s the bathroom?' },
              { front: 'sofa', ipa: '/ˈsəʊfə/', back: 'диван', example: 'There’s a big sofa.' },
              { front: 'fridge', ipa: '/frɪdʒ/', back: 'холодильник', example: 'Is there a fridge?' },
              { front: 'window', back: 'вікно', example: 'There are two windows.' },
              { front: 'small', back: 'маленький', example: 'It’s small, but it’s cosy.' },
              { front: 'cosy', ipa: '/ˈkəʊzi/', back: 'затишний', example: 'My bedroom is cosy.' },
              { front: 'Come in!', back: 'Заходь! / Заходьте!' },
              { front: 'Welcome to my flat!', back: 'Ласкаво просимо до моєї квартири!' },
              { front: 'Here’s the kitchen.', back: 'Ось кухня.' },
              { front: 'It’s small, but it’s cosy.', back: 'Вона маленька, але затишна.' },
              { front: 'Where’s the bathroom?', back: 'Де ванна кімната?' }
            ]
          },
          {
            id: 'flat-vanish',
            type: 'vanish',
            title: 'Disappearing phrase',
            instructions: 'Прочитайте фразу вголос. Натисніть «Далі»: одне слово зникне. Знову скажіть фразу повністю. Повторюйте, доки не зникнуть усі слова, а потім напишіть фразу.',
            items: [
              { id: 'p1', text: 'Come in!' },
              { id: 'p2', text: 'Welcome to my flat!' },
              { id: 'p3', text: 'Here’s the kitchen.', alts: ['Here is the kitchen.'] },
              { id: 'p4', text: 'It’s small, but it’s cosy.', alts: ['It is small, but it is cosy.', 'It’s small, but it is cosy.', 'It is small, but it’s cosy.'] },
              { id: 'p5', text: 'Where’s the bathroom?', alts: ['Where is the bathroom?'] }
            ]
          },
          {
            id: 'flat-listen-trap',
            instant: true,
            type: 'choice',
            title: 'Sound trap',
            instructions: 'Послухайте й оберіть, що ви почули.',
            items: [
              { id: 'a1', q: 'Listen 1', say: TRAP[3], options: TRAP, answer: 3 },
              { id: 'a2', q: 'Listen 2', say: TRAP[0], options: TRAP, answer: 0 },
              { id: 'a3', q: 'Listen 3', say: TRAP[2], options: TRAP, answer: 2 },
              { id: 'a4', q: 'Listen 4', say: TRAP[1], options: TRAP, answer: 1 },
              { id: 'a5', q: 'Listen 5', say: TRAP[0], options: TRAP, answer: 0 }
            ]
          }
        ]
      },

      {
        id: 'reading',
        title: 'Reading',
        exercises: [
          {
            id: 'nick-read-text',
            type: 'rule',
            title: 'Nick’s new flat',
            instructions: 'Подивіться на фото. Прочитайте текст. Вивчіть нові слова під текстом.',
            html: `
<img class="read-pic" src="media/a1/nick-flat-room.jpg" alt="A small bedroom with a bed, a desk, a lamp and a window" loading="lazy">
${NICK_TEXT.split(/\n\s*\n/).map((p) => '<p>' + p + '</p>').join('\n')}
<h3>New words</h3>
<div class="table-wrap"><table>
  <tr><th>Word</th><th>Translation</th></tr>
  ${NEW_WORDS.map(([en, ua]) => '<tr><td><b>' + en + '</b></td><td>' + ua + '</td></tr>').join('\n  ')}
</table></div>`
          },
          {
            id: 'nick-questions',
            type: 'speaking',
            title: 'Reading comprehension',
            instructions: 'Дайте відповідь на питання повними реченнями.',
            passage: NICK,
            groups: [
              {
                questions: [
                  { q: 'How old is Nick? (If the text doesn’t say, skip this question.)', model: 'The text doesn’t say. He is a young man.' },
                  { q: 'Where does Nick live?', model: 'He lives in a small flat.' },
                  { q: 'Does Nick live with his parents?', model: 'No, he doesn’t. He lives alone.' },
                  { q: 'What is in his flat?', model: 'There is a bed, a table and a lamp.' },
                  { q: 'Why does Nick move the light bulb?', model: 'Because he has only one light bulb.' },
                  { q: 'Where did Nick work?', model: 'He worked in a pub.' },
                  { q: 'Why does Susan want Nick to come home?', model: 'Because she worries about her son.' },
                  { q: 'Who helps Nick with the rent?', model: 'Ben helps Nick with the rent.' }
                ]
              }
            ]
          },
          {
            id: 'nick-tf',
            type: 'truefalse',
            title: 'True or False?',
            instructions: 'Прочитайте речення. Правда чи неправда?',
            passage: NICK,
            items: [
              { id: 't1', s: 'Nick lives with his parents.', answer: false, explain: 'He lives alone.' },
              { id: 't2', s: 'His flat is small and messy.', answer: true },
              { id: 't3', s: 'Susan likes Nick’s flat.', answer: false, explain: 'She doesn’t like the flat.' },
              { id: 't4', s: 'Nick has two light bulbs.', answer: false, explain: 'He has only one light bulb.' },
              { id: 't5', s: 'Nick works in a hospital.', answer: false, explain: 'He has no job now. He worked in a pub.' },
              { id: 't6', s: 'The landlord wants money.', answer: true },
              { id: 't7', s: 'Ben wants Nick to learn responsibility.', answer: true },
              { id: 't8', s: 'Ben helps Nick with the rent.', answer: true }
            ]
          },
          {
            id: 'nick-choice',
            type: 'choice',
            title: 'Choose the correct answer',
            instructions: 'Оберіть A, B або C.',
            passage: NICK,
            items: [
              { id: 'c1', q: 'Nick lives in a…', options: ['house', 'flat', 'hotel'], answer: 1 },
              { id: 'c2', q: 'Who visits Nick?', options: ['His friends', 'His teachers', 'His parents'], answer: 2 },
              { id: 'c3', q: 'Susan is…', options: ['surprised', 'happy', 'bored'], answer: 0 },
              { id: 'c4', q: 'Nick has only one…', options: ['bed', 'lamp', 'light bulb'], answer: 2 },
              { id: 'c5', q: 'Nick worked in a…', options: ['school', 'pub', 'shop'], answer: 1 },
              { id: 'c6', q: 'Who wants Nick to come home?', options: ['Ben', 'Susan', 'The landlord'], answer: 1 },
              { id: 'c7', q: 'Who pays the rent?', options: ['Ben helps Nick', 'Susan’s friend', 'The landlord'], answer: 0 }
            ]
          },
          {
            id: 'nick-complete',
            type: 'dragdrop',
            title: 'Complete the sentences',
            instructions: 'Доповніть речення словами з рамки.',
            passage: NICK,
            items: [
              { id: 'w1', text: 'Nick lives in a small {{flat}}.' },
              { id: 'w2', text: 'He lives {{alone}}.' },
              { id: 'w3', text: 'Ben and Susan are his {{parents}}.' },
              { id: 'w4', text: 'Nick has only one {{lamp}}.' },
              { id: 'w5', text: 'Nick doesn’t have a {{job}}.' },
              { id: 'w6', text: 'The {{landlord}} comes to Nick’s flat.' },
              { id: 'w7', text: 'Nick has problems with {{money}}.' },
              { id: 'w8', text: 'Ben helps Nick with the {{rent}}.' }
            ],
            distractors: []
          },
          {
            id: 'nick-order',
            type: 'order',
            title: 'Put the words in the correct order',
            instructions: 'Складіть правильні речення.',
            items: [
              { id: 'o1', prompt: 'lives / Nick / alone', answer: 'Nick lives alone.' },
              { id: 'o2', prompt: 'small / is / His / flat', answer: 'His flat is small.' },
              { id: 'o3', prompt: 'parents / his / visit / him', answer: 'His parents visit him.' },
              { id: 'o4', prompt: 'one / has / Nick / lamp', answer: 'Nick has one lamp.' },
              { id: 'o5', prompt: 'job / lost / his / He', answer: 'He lost his job.' },
              { id: 'o6', prompt: 'wants / money / landlord / The', answer: 'The landlord wants money.' },
              { id: 'o7', prompt: 'home / Susan / wants / Nick / to / come', answer: 'Susan wants Nick to come home.' },
              { id: 'o8', prompt: 'helps / Ben / Nick', answer: 'Ben helps Nick.' }
            ]
          },
          {
            id: 'nick-match',
            type: 'match',
            title: 'Match the questions and answers',
            instructions: 'З’єднайте питання з відповіддю.',
            pairs: [
              ['Where does Nick live?', 'In a small flat.'],
              ['Who visits Nick?', 'His parents.'],
              ['Where did Nick work?', 'In a pub.'],
              ['Why does Susan want Nick home?', 'Because she worries about Nick.'],
              ['What does the landlord want?', 'Rent money.'],
              ['Who helps Nick?', 'Ben.']
            ],
            rightOrder: [2, 3, 0, 1, 4, 5]
          }
        ]
      },

      {
        id: 'grammar',
        title: 'Grammar',
        exercises: [
          {
            id: 'flat-rule',
            type: 'rule',
            title: 'Here is or There is?',
            instructions: 'Подивіться на таблицю. Прочитайте приклади вголос.',
            html: `
<div class="table-wrap"><table>
  <tr><th></th><th>I’m showing it<br><span class="muted small">ось</span></th><th>It exists / it is in the room<br><span class="muted small">є</span></th></tr>
  <tr><td><b>one</b></td><td><mark>Here’s</mark> the kitchen.</td><td><mark>There’s</mark> a sofa.</td></tr>
  <tr><td><b>many</b></td><td><mark>Here are</mark> the bedrooms.</td><td><mark>There are</mark> two windows.</td></tr>
</table></div>
<div class="ex-line"><b>Here is / Here are</b> = «ось»: you point at it or give it to someone.</div>
<div class="ex-line"><b>There is / There are</b> = «є»: you say what is in a place.</div>
<div class="tip"><b>Questions:</b><br>
<b>Is there</b> a fridge? — Yes, there <b>is</b>. / No, there <b>isn’t</b>.<br>
<b>Are there</b> two windows? — Yes, there <b>are</b>. / No, there <b>aren’t</b>.</div>`
          },
          {
            id: 'here-is-are',
            type: 'gap',
            title: 'Here is / Here are',
            instructions: 'Вставте Here is або Here are. Пам’ятайте: Here = «ось». Ми показуємо на щось або даємо щось.',
            items: [
              { id: 'h1', text: '{{Here is|Here’s}} my room!', hint: 'Ось моя кімната!' },
              { id: 'h2', text: '{{Here are}} your keys!', hint: 'Ось твої ключі!' },
              { id: 'h3', text: '{{Here is|Here’s}} the kitchen!', hint: 'Ось кухня!' },
              { id: 'h4', text: '{{Here is|Here’s}} your coffee!', hint: 'Ось твоя кава!' },
              { id: 'h5', text: '{{Here are}} the bedrooms!', hint: 'Ось спальні!' }
            ]
          },
          {
            id: 'there-is-are',
            type: 'gap',
            title: 'There is / There are',
            instructions: 'Вставте There is або There are. Пам’ятайте: There = «є». Ми говоримо, що щось знаходиться в певному місці.',
            items: [
              { id: 't1', text: '{{There is|There’s}} a bed in my room.', hint: 'У моїй кімнаті є ліжко.' },
              { id: 't2', text: '{{There are}} two windows in the kitchen.', hint: 'На кухні є два вікна.' },
              { id: 't3', text: '{{There is|There’s}} a sofa in the living room.', hint: 'У вітальні є диван.' },
              { id: 't4', text: '{{There are}} three chairs near the table.', hint: 'Біля столу є три стільці.' },
              { id: 't5', text: '{{There is|There’s}} a fridge in the kitchen.', hint: 'На кухні є холодильник.' }
            ]
          }
        ]
      },

      {
        id: 'final',
        title: 'Final check',
        exercises: [
          {
            id: 'flat-final',
            type: 'gap',
            title: '5 phrases from memory',
            instructions: 'Напишіть фразу повністю. Перші літери — підказка.',
            resultUnit: 'phrases',
            items: [
              { id: 'f1', text: '(Ваш друг стоїть за дверима.) {{Come in}}!', hint: 'C___ i_!' },
              { id: 'f2', text: '(Ваші батьки вперше бачать вашу квартиру.) {{Welcome to my flat}}!', hint: 'W______ t_ m_ f___!' },
              { id: 'f3', text: '(Ви відчиняєте двері на кухню.) {{Here’s the kitchen|Here is the kitchen}}.', hint: 'H_____ t__ k______.' },
              { id: 'f4', text: '(Ваша квартира невелика, але вам вона подобається.) {{It’s small, but it’s cosy|It is small, but it is cosy|It’s small but it’s cosy}}.', hint: 'I__ s____, b__ i__ c___.' },
              { id: 'f5', text: '(Ви у квартирі друга, і вам потрібен туалет.) {{Where’s the bathroom|Where is the bathroom}}?', hint: 'W______ t__ b_______?' }
            ]
          }
        ]
      }
    ],

    glossary: {
      'flat': 'квартира', 'living room': 'вітальня', 'bedroom': 'спальня', 'kitchen': 'кухня', 'bathroom': 'ванна кімната',
      'sofa': 'диван', 'fridge': 'холодильник', 'window': 'вікно', 'small': 'маленький', 'cosy': 'затишний',
      'come in': 'заходь(те)', 'welcome': 'ласкаво просимо', 'welcome to': 'ласкаво просимо до', "here's": 'ось (є)', 'here is': 'ось', 'here are': 'ось (кілька)',
      "there's": 'є (там)', 'there is': 'є', 'there are': 'є (кілька)', "there isn't": 'немає', "there aren't": 'немає (кількох)', 'is there': 'чи є',
      'are there': 'чи є (кілька)', "where's": 'де (є)', 'where': 'де', "it's": 'це є; воно', 'but': 'але', 'my': 'мій', 'your': 'твій; ваш',
      'live': 'жити', 'house': 'будинок', 'home': 'дім', 'big': 'великий', 'favourite': 'улюблений', 'room': 'кімната', 'who': 'хто',
      'visits': 'відвідує', 'visit': 'відвідувати', 'show': 'показувати', 'around': 'навколо; по', 'mum': 'мама', 'dad': 'тато', 'parents': 'батьки',
      'cosy flat': 'затишна квартира', 'brighton': 'Брайтон (місто)', 'second': 'другий', 'floor': 'поверх', 'near': 'біля', 'sea': 'море',
      'with': 'з', 'two': 'два', 'one': 'один', 'three': 'три', 'new': 'новий', 'garden': 'сад', 'next to': 'поруч з', 'a night': 'за ніч',
      'night': 'ніч', 'message': 'повідомлення; написати', 'message me': 'напишіть мені', 'hi': 'привіт', 'says': 'каже', 'asks': 'питає',
      'very': 'дуже', 'no food': 'немає їжі', 'food': 'їжа', 'in it': 'у ньому', 'ok': 'нормально', 'chairs': 'стільці', 'chair': 'стілець',
      'love': 'з любов’ю', 'text': 'текст', 'two flats': 'дві квартири', 'full of': 'повний', 'review': 'відгук', 'sentence': 'речення',
      'false': 'неправдивий', 'true': 'правдивий', 'which': 'який', 'that’s ok': 'це нормально', "that's ok": 'це нормально', 'keys': 'ключі', 'key': 'ключ',
      'open': 'відчиняти', 'door': 'двері', 'describe': 'описувати', 'give': 'давати', 'friend': 'друг', 'look': 'дивись', 'oh': 'ох',
      'yes': 'так', 'no': 'ні', 'and': 'і', 'listen': 'слухати', 'sound trap': 'звукова пастка', 'trap': 'пастка', 'what': 'що',
      'what do you say': 'що ви скажете', 'disappearing phrase': 'фраза, що зникає', 'phrase': 'фраза', 'phrases': 'фрази',
      'find the lie': 'знайдіть неправду', 'lie': 'неправда', 'show or tell': 'показати чи розповісти', 'from memory': 'з пам’яті',
      'memory': 'пам’ять', 'exists': 'існує', 'showing': 'показую', 'point at': 'показувати на', 'someone': 'хтось', 'place': 'місце',
      'questions': 'питання', 'many': 'багато', 'words': 'слова', 'about': 'про', 'kitchens': 'кухні', 'windows': 'вікна', 'bedrooms': 'спальні',
      "lucy's": 'Люсі (чий)', "tom's": 'Тома (чий)', "anna's": 'Анни (чий)', "parents'": 'батьків', 'final check': 'підсумкова перевірка',
      'casa de nick': 'дім Ніка (жарт, ісп. casa — дім)', 'son': 'син', 'mother': 'мати', 'thought': 'подумала',
      'pop over': 'заскочити (в гості)', "she'd": 'вона б', "what's next": 'що далі', 'pause': 'пауза', 'opens': 'відчиняє',
      'grand tour': 'велика екскурсія', 'let me': 'дозвольте мені', 'let me give you': 'дозвольте влаштувати вам', 'next': 'далі',
      'shows': 'показує', 'so many rooms': 'стільки кімнат', 'so many': 'так багато', 'rooms': 'кімнати', 'loo': 'туалет (розм., брит.)',
      'toilet': 'туалет', 'british english': 'британська англійська', 'joking': 'жартує', "no, i'm fine": 'ні, я в порядку', 'fine': 'в порядку',
      'without sound': 'без звуку', 'young': 'молодий', 'alone': 'сам, на самоті', 'independent': 'незалежний', 'nice': 'гарний', 'messy': 'неохайний, безладний', 'bed': 'ліжко', 'table': 'стіл', 'lamp': 'лампа', 'comfortable': 'комфортний', 'one day': 'одного дня', 'surprised': 'здивований', 'dirty': 'брудний', 'looks around': 'роззирається', 'jokes': 'жарти', 'problem': 'проблема', 'light bulb': 'лампочка', 'bulb': 'лампочка', 'moves': 'переносить', 'another': 'інший', 'then': 'потім', 'landlord': 'орендодавець', 'rent': 'оренда, орендна плата', 'rent money': 'гроші за оренду', 'money': 'гроші', 'job': 'робота', 'worked': 'працював', 'pub': 'паб', 'lost': 'втратив', 'also': 'також', 'worries': 'хвилюється', 'worry': 'хвилюватися', 'must': 'мусить', 'learn': 'вчитися', 'responsible': 'відповідальний', 'responsibility': 'відповідальність', 'in the end': 'зрештою', 'helps': 'допомагає', 'stay': 'залишатися', 'take care of': 'піклуватися про', 'himself': 'себе', 'apartment': 'квартира', 'look like': 'виглядати', 'think about': 'думати про', 'family': 'сім’я', 'how many': 'скільки', 'why': 'чому', 'would you like': 'чи хотіли б ви', 'future': 'майбутнє', 'need': 'потребувати', 'how old': 'скільки років', 'skip': 'пропустити', 'hospital': 'лікарня', 'pays': 'платить', 'hotel': 'готель', 'teachers': 'вчителі', 'friends': 'друзі', 'happy': 'щасливий', 'bored': 'знуджений', 'school': 'школа', 'coffee': 'кава', 'near': 'біля', 'correct': 'правильний', 'order': 'порядок', 'answers': 'відповіді', 'complete': 'доповнити', 'comprehension': 'розуміння', 'new words': 'нові слова', 'word': 'слово', 'translation': 'переклад', 'about you': 'про вас', 'about the video': 'про відео', 'let’s talk': 'поговорімо', "let's talk": 'поговорімо', 'goodbye': 'до побачення', 'see you soon': 'до зустрічі', 'starts': 'починає', 'tour': 'екскурсія', 'already': 'вже', 'inside': 'всередині', 'knows': 'знає', 'guest': 'гість', 'host': 'господар', 'joke': 'жарт', 'makes a joke': 'жартує', 'tiny': 'крихітний', 'opens the door': 'відчиняє двері', 'sound': 'звук', 'watch': 'дивитися', 'does': 'робить (доп. дієслово)', 'say': 'казати', 'ask': 'питати', 'in this lesson': 'у цьому уроці'
    }
  });
})();
