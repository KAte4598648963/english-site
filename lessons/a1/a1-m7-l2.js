/*
 * A1 · Module 7 · Lesson 2 — Welcome to my flat! (video lesson)
 * Video: “When your mum and dad visit your first flat | My Family - BBC” (YouTube wXFQ-ibAIIM),
 * owner’s screen recording media/a1/my-family-flat.mp4 (4:13). The lesson uses 0:00–1:08.
 * Target: 5 phrases (Come in! / Welcome to my flat! / Here’s the kitchen. / It’s small, but it’s cosy. / Where’s the bathroom?)
 * + there is / there are vs here is / here are. 15 exercises, strictly linear.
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

  const TEXT_A = {
    title: 'Text A · Cosy flat in Brighton',
    text: `COSY FLAT IN BRIGHTON

Welcome to my flat! It’s on the second floor, near the sea. It’s small, but it’s cosy. There’s a living room with a big sofa and two windows. There’s one bedroom. The kitchen is small, and there’s a new fridge. There isn’t a garden. The bathroom is next to the bedroom.

£60 a night. Message me: Lucy`
  };

  const TEXT_B = {
    title: 'Text B · A message from Mum',
    text: `Hi Kate! Dad and I are at Tom’s new flat. Tom says, “Come in! Here’s the kitchen!” It’s very small. There’s a fridge, but there’s no food in it! The living room is OK. There are two chairs and a sofa. Dad asks, “Where’s the bathroom?” Tom says, “It’s next to the bedroom, Dad!”

Love, Mum`
  };

  const REVIEW = {
    title: 'Anna’s review',
    text: `1. The flat is near the sea.

2. It’s small, but it’s cosy.

3. There are three windows in the living room.

4. There’s a new fridge in the kitchen.

5. There isn’t a garden, but that’s OK.`
  };

  const PHRASES = ['Come in!', 'Welcome to my flat!', 'Here’s the kitchen.', 'It’s small, but it’s cosy.', 'Where’s the bathroom?'];
  const HT = ['Here’s', 'Here are', 'There’s', 'There are'];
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
            player: { src: VIDEO_SRC, poster: POSTER, start: 0, end: 76.5, title: 'My Family: Mum and Dad visit Nick’s flat' },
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
            title: 'About your home',
            instructions: 'Дайте відповідь на питання повними реченнями.',
            tasks: [
              { id: 't1', q: 'Do you live in a flat or a house?' },
              { id: 't2', q: 'Is your home big or small?' },
              { id: 't3', q: 'What’s your favourite room?' },
              { id: 't4', q: 'Who visits you at home?' },
              { id: 't5', q: 'Is your kitchen cosy?' }
            ]
          },
          {
            id: 'flat-roleplay',
            type: 'speaking',
            title: 'Parents’ visit',
            instructions: 'Ви господар, а викладач — ваша мама чи тато, які вперше прийшли до вас у гості. Проведіть їх вашою справжньою квартирою. Використайте всі 5 фраз.',
            checklist: PHRASES,
            teacherNote: 'Ask: Where’s the bathroom? Is there a fridge? Is it small? The learner answers with Here’s… / There’s… / It’s small, but it’s cosy.',
            tasks: [{ id: 'r1', q: 'Show your mum or dad around your flat.' }]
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
            id: 'flat-situations',
            type: 'match',
            title: 'What do you say?',
            instructions: 'Що ви скажете в цій ситуації? З’єднайте ситуацію з фразою.',
            pairs: [
              ['Ваш друг стоїть за дверима.', 'Come in!'],
              ['Батьки вперше бачать вашу квартиру.', 'Welcome to my flat!'],
              ['Ви відчиняєте двері на кухню.', 'Here’s the kitchen.'],
              ['Квартира невелика, але вам у ній подобається.', 'It’s small, but it’s cosy.'],
              ['Ви в гостях і шукаєте туалет.', 'Where’s the bathroom?']
            ],
            rightOrder: [2, 4, 0, 3, 1]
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
            id: 'flat-read-tf',
            type: 'truefalse',
            title: 'Two flats',
            instructions: 'Прочитайте обидва тексти. Правда чи неправда?',
            passage: [TEXT_A, TEXT_B],
            items: [
              { id: 'r1', s: 'Lucy’s flat is near the sea.', answer: true },
              { id: 'r2', s: 'There are two bedrooms in Lucy’s flat.', answer: false, explain: 'Text A: There’s one bedroom.' },
              { id: 'r3', s: 'There’s a garden.', answer: false, explain: 'Text A: There isn’t a garden.' },
              { id: 'r4', s: 'Lucy’s bathroom is next to the bedroom.', answer: true },
              { id: 'r5', s: 'Tom’s fridge is full of food.', answer: false, explain: 'Text B: there’s no food in it!' },
              { id: 'r6', s: 'There are two chairs in Tom’s living room.', answer: true },
              { id: 'r7', s: 'Dad asks, “Where’s the bathroom?”', answer: true },
              { id: 'r8', s: 'Mum says Tom’s kitchen is big.', answer: false, explain: 'Text B: It’s very small.' }
            ]
          },
          {
            id: 'flat-inventory',
            type: 'sort',
            title: 'What’s in Lucy’s flat?',
            instructions: 'Прочитайте текст A. Розкладіть картки: що є у квартирі Люсі, а чого немає.',
            passage: [TEXT_A],
            columns: [
              { title: 'There is / There are', ua: 'є', items: ['a big sofa', 'two windows', 'one bedroom', 'a new fridge', 'a bathroom'] },
              { title: 'There isn’t / There aren’t', ua: 'немає', items: ['a garden', 'two bedrooms', 'a big kitchen'] }
            ]
          },
          {
            id: 'flat-lie',
            type: 'choice',
            title: 'Find the lie',
            instructions: 'Анна жила у квартирі Люсі і написала відгук. Одне речення неправдиве. Знайдіть його.',
            passage: [TEXT_A, REVIEW],
            items: [
              {
                id: 'l1',
                q: 'Which sentence in Anna’s review is false?',
                options: ['1', '2', '3', '4', '5'],
                answer: 2,
                explain: 'Text A: There’s a living room with a big sofa and two windows.'
              }
            ]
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
            id: 'flat-here-there',
            type: 'choice',
            title: 'Show or tell?',
            instructions: 'Прочитайте ситуацію в дужках і оберіть правильний початок речення.',
            items: [
              { id: 'h1', q: '(You open the kitchen door.) ___ the kitchen.', options: HT, answer: 0 },
              { id: 'h2', q: '(You describe your room.) ___ two windows in my room.', options: HT, answer: 3 },
              { id: 'h3', q: '(You give your friend the keys.) ___ your keys.', options: HT, answer: 1 },
              { id: 'h4', q: '(You describe the kitchen.) ___ a new fridge.', options: HT, answer: 2 },
              { id: 'h5', q: '(You open the bathroom door.) ___ the bathroom.', options: HT, answer: 0 },
              { id: 'h6', q: '(You describe the living room.) ___ a big sofa.', options: HT, answer: 2 },
              { id: 'h7', q: '(You show two bedrooms.) ___ the bedrooms.', options: HT, answer: 1 },
              { id: 'h8', q: '(You describe the living room.) ___ three chairs.', options: HT, answer: 3 }
            ]
          },
          {
            id: 'flat-dialogue-gap',
            type: 'gap',
            title: 'Tom’s flat',
            instructions: 'Мама і тато прийшли до Тома. Вставте пропущені слова.',
            note: '<p><b>Here’s</b> · <b>Here are</b> · <b>There’s</b> · <b>There are</b> · <b>Is there…?</b> · <b>Where’s…?</b></p>',
            items: [
              { id: 'd1', text: 'Tom: {{Come in}}! Welcome to my flat!' },
              { id: 'd2', text: 'Mum: Oh! It {{is|’s}} very small, Tom.' },
              { id: 'd3', text: 'Tom: Yes, it’s small, but it’s {{cosy}}. {{Here’s|Here is}} the kitchen.' },
              { id: 'd4', text: 'Dad: {{Is there}} a fridge?' },
              { id: 'd5', text: 'Tom: Yes, {{there is}}. And {{there are|there’re}} two windows in the living room.' },
              { id: 'd6', text: 'Mum: {{Where’s|Where is}} the bathroom?' },
              { id: 'd7', text: 'Tom: It’s next to the bedroom. Look, {{here are}} your keys!' }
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
      'without sound': 'без звуку', 'goodbye': 'до побачення', 'see you soon': 'до зустрічі', 'starts': 'починає', 'tour': 'екскурсія', 'already': 'вже', 'inside': 'всередині', 'knows': 'знає', 'guest': 'гість', 'host': 'господар', 'joke': 'жарт', 'makes a joke': 'жартує', 'tiny': 'крихітний', 'opens the door': 'відчиняє двері', 'sound': 'звук', 'watch': 'дивитися', 'does': 'робить (доп. дієслово)', 'say': 'казати', 'ask': 'питати', 'in this lesson': 'у цьому уроці'
    }
  });
})();
