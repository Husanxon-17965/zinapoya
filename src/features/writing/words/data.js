// Words for writing (plan section 8, Phase 1): 4 topic packs, the Function Phrase Bank and the Linker ladder.
// All our own text. Exam language stays English; every word also has a short Uzbek meaning.
// Use ‘ (U+2018) for o‘/g‘ and ’ (U+2019) for the tutuq belgisi in Uzbek.

export const LEVELS = ['B1', 'B2', 'C1'];
export const REGISTERS = ['formal', 'neutral', 'informal'];

// word: [word, part of speech, level, register, simple meaning, Uzbek meaning, example (in an email or post), collocations]
const P = (id, emoji, color, title, intro, tasks, words) => ({
  id,
  emoji,
  color,
  title,
  intro,
  tasks: tasks.map(([part, taskId]) => ({ part, id: taskId })),
  words: words.map(([word, pos, level, register, meaning, uz, example, collocations]) => ({
    word,
    pos,
    level,
    register,
    meaning,
    uz,
    example,
    collocations,
  })),
});

export const WRITING_PACKS = [
  P('complaints', '😤', '#dc2626', 'Complaints & refunds', 'Broken things, late repairs, bad service — and how to ask for your money back.',
    [['1.2', 'phone-repair-delay'], ['1.2', 'course-platform-price'], ['1.2', 'hotel-overbooked']],
    [
      ['refund', 'noun', 'B1', 'neutral', 'money that is paid back to you', 'pulni qaytarish', 'I would like a full refund for the watch.', ['a full refund', 'ask for a refund', 'be entitled to a refund']],
      ['replacement', 'noun', 'B1', 'neutral', 'a new thing instead of a broken one', 'almashtirish (yangisini berish)', 'I would accept a replacement if it arrives this week.', ['send a replacement', 'a free replacement']],
      ['faulty', 'adjective', 'B2', 'formal', 'not working properly', 'nosoz, buzuq', 'The charger was faulty from the first day.', ['a faulty product', 'faulty goods', 'turn out to be faulty']],
      ['compensation', 'noun', 'B2', 'formal', 'money paid to you because of a problem you had', 'tovon puli (kompensatsiya)', 'I believe I am entitled to some compensation for the delay.', ['claim compensation', 'offer compensation', 'receive compensation']],
      ['inconvenience', 'noun', 'B2', 'formal', 'a problem that makes things difficult for you', 'noqulaylik', 'The delay has caused me a great deal of inconvenience.', ['cause inconvenience', 'apologise for the inconvenience']],
      ['unacceptable', 'adjective', 'B2', 'formal', 'too bad to accept', 'qabul qilib bo‘lmaydigan', 'Waiting three weeks for a simple repair is unacceptable.', ['completely unacceptable', 'find something unacceptable']],
      ['receipt', 'noun', 'B1', 'neutral', 'a paper that shows what you paid', 'chek (to‘lov cheki)', 'Please find attached a copy of my receipt.', ['keep the receipt', 'a copy of the receipt']],
      ['warranty', 'noun', 'B2', 'neutral', 'a promise to repair a product for free for some time', 'kafolat', 'My phone is still under warranty, so the repair should be free.', ['under warranty', 'a one-year warranty']],
      ['resolve', 'verb', 'B2', 'formal', 'find an answer to a problem', 'hal qilmoq', 'I hope we can resolve this matter quickly.', ['resolve a problem', 'resolve the matter', 'resolve the issue']],
      ['disappointed (with)', 'adjective', 'B1', 'neutral', 'sad because something was worse than you hoped', '…dan hafsalasi pir bo‘lgan', 'I was very disappointed with the quality of the service.', ['deeply disappointed', 'disappointed with the service']],
      ['take action', 'phrase', 'B2', 'formal', 'do something to solve a problem', 'chora ko‘rmoq', 'I expect your company to take action immediately.', ['take immediate action', 'take the necessary action']],
      ['misleading', 'adjective', 'B2', 'formal', 'making you believe something that is not true', 'chalg‘ituvchi', 'The information on your website was misleading.', ['misleading information', 'a misleading advert']],
      ['rip-off', 'noun', 'B2', 'informal', 'something that costs far too much', 'juda qimmat, aldov', 'Honestly, £40 for delivery was a total rip-off!', ['a total rip-off', 'a complete rip-off']],
      ['fed up (with)', 'adjective', 'B1', 'informal', 'tired and annoyed because something goes on too long', 'jonga tegmoq, bezor bo‘lmoq', 'I’m so fed up with waiting for my phone!', ['really fed up', 'fed up with waiting']],
    ]),

  P('clubs', '🎟️', '#7c3aed', 'Clubs, events & volunteering', 'Club news, cancelled trips, renovations, and offering to help.',
    [['1.1', 'football-tournament-volunteers'], ['1.2', 'charity-book-fair'], ['1.2', 'community-park-plan']],
    [
      ['membership', 'noun', 'B1', 'neutral', 'being a member of a club', 'a’zolik', 'My membership runs until the end of the year.', ['annual membership', 'renew your membership', 'a membership fee']],
      ['renovation', 'noun', 'B2', 'neutral', 'repairing and improving a building', 'ta’mirlash', 'The club will be closed for renovation for a month.', ['closed for renovation', 'renovation work']],
      ['postpone', 'verb', 'B1', 'formal', 'move an event to a later time', 'keyinga qoldirmoq', 'The trip has been postponed until May.', ['postpone an event', 'postpone until next week']],
      ['cancel', 'verb', 'B1', 'neutral', 'decide that something will not happen', 'bekor qilmoq', 'Unfortunately, the cooking class has been cancelled.', ['cancel a booking', 'cancel an event']],
      ['at short notice', 'phrase', 'B2', 'neutral', 'with very little warning', 'oldindan ogohlantirmasdan, shoshilinch', 'It is not fair to change the timetable at such short notice.', ['cancel at short notice', 'change plans at short notice']],
      ['volunteer', 'noun / verb', 'B1', 'neutral', 'a person who works for free to help; to offer to help', 'ko‘ngilli; ko‘ngilli bo‘lmoq', 'I would love to volunteer at the book fair.', ['volunteer to help', 'a volunteer role']],
      ['register (for)', 'verb', 'B1', 'formal', 'put your name on a list to take part', 'ro‘yxatdan o‘tmoq', 'I would like to register for the photography workshop.', ['register for a course', 'register online']],
      ['facilities', 'noun', 'B2', 'neutral', 'the rooms and equipment for an activity', 'sharoitlar (xona va jihozlar)', 'The new facilities will make training much more comfortable.', ['sports facilities', 'modern facilities', 'improve the facilities']],
      ['participant', 'noun', 'B2', 'neutral', 'a person who takes part in something', 'ishtirokchi', 'Every participant will receive a certificate.', ['all participants', 'participants in the event']],
      ['organiser', 'noun', 'B1', 'neutral', 'a person who plans an event', 'tashkilotchi', 'I am writing to thank the organisers for a wonderful evening.', ['event organisers', 'thank the organisers']],
      ['contribute (to)', 'verb', 'B2', 'formal', 'give your help, time or ideas', 'hissa qo‘shmoq', 'I would be glad to contribute to the planning of the event.', ['contribute ideas', 'contribute to the event']],
      ['look forward to', 'phrase', 'B1', 'neutral', 'feel happy about something that will happen', 'intiqlik bilan kutmoq', 'I am really looking forward to the reopening!', ['look forward to hearing from you', 'look forward to meeting you']],
      ['get involved (in)', 'phrase', 'B1', 'informal', 'take part in something', 'qatnashmoq, qo‘shilmoq', 'You should totally get involved in the park clean-up!', ['get involved in a project', 'get more involved']],
      ['reopen', 'verb', 'B1', 'neutral', 'open again after being closed', 'qayta ochilmoq', 'When is the gym going to reopen?', ['reopen next month', 'reopen to the public']],
    ]),

  P('travel', '🧳', '#0891b2', 'Travel & hotels', 'Bookings, hotel problems, trips and places worth visiting.',
    [['1.2', 'hotel-overbooked'], ['1.1', 'bus-route-change'], ['2', 'tourism-historic-cities']],
    [
      ['accommodation', 'noun', 'B1', 'neutral', 'a place to stay', 'turar joy', 'The accommodation was clean but very noisy.', ['book accommodation', 'cheap accommodation']],
      ['reservation', 'noun', 'B1', 'formal', 'an arrangement to keep a room or a seat for you', 'bron (oldindan band qilish)', 'I made a reservation for two nights in March.', ['make a reservation', 'confirm a reservation', 'cancel a reservation']],
      ['overbooked', 'adjective', 'B2', 'neutral', 'having sold more rooms or seats than there are', 'ortiqcha bron qilingan', 'When we arrived, we were told the hotel was overbooked.', ['an overbooked hotel', 'an overbooked flight']],
      ['itinerary', 'noun', 'C1', 'formal', 'a detailed plan of a journey', 'sayohat rejasi (marshrut)', 'Could you send me the full itinerary for the trip?', ['a detailed itinerary', 'plan an itinerary']],
      ['sightseeing', 'noun', 'B1', 'neutral', 'visiting famous places as a tourist', 'diqqatga sazovor joylarni ko‘rish', 'We spent the whole afternoon sightseeing in Bukhara.', ['go sightseeing', 'a sightseeing tour']],
      ['breathtaking', 'adjective', 'B2', 'neutral', 'extremely beautiful', 'hayratlanarli darajada go‘zal', 'The view from our room was breathtaking.', ['a breathtaking view', 'breathtaking scenery']],
      ['crowded', 'adjective', 'B1', 'neutral', 'full of people', 'odam gavjum', 'The old city gets very crowded in summer.', ['extremely crowded', 'crowded streets']],
      ['delay', 'noun / verb', 'B1', 'neutral', 'when something happens later than planned', 'kechikish; kechiktirmoq', 'Our bus had a two-hour delay.', ['a long delay', 'without delay', 'apologise for the delay']],
      ['affordable', 'adjective', 'B2', 'neutral', 'cheap enough for most people', 'hamyonbop', 'Hostels are an affordable option for students.', ['affordable prices', 'an affordable option']],
      ['local cuisine', 'phrase', 'B2', 'neutral', 'the typical food of a place', 'mahalliy taomlar', 'Trying the local cuisine is the best part of travelling.', ['try the local cuisine', 'taste the local cuisine']],
      ['on arrival', 'phrase', 'B2', 'formal', 'when you arrive', 'yetib kelganda', 'On arrival, we were told that our room was not ready.', ['pay on arrival', 'check in on arrival']],
      ['enquire (about)', 'verb', 'B2', 'formal', 'ask for information', '…haqida so‘rab bilmoq', 'I am writing to enquire about your weekend tours.', ['enquire about prices', 'enquire about availability']],
      ['unforgettable', 'adjective', 'B1', 'neutral', 'so good that you will always remember it', 'unutilmas', 'It was an unforgettable trip!', ['an unforgettable experience', 'an unforgettable trip']],
      ['must-see', 'noun', 'B2', 'informal', 'a place you really should visit', 'albatta ko‘rish kerak bo‘lgan joy', 'Registan Square is a must-see if you visit Samarkand.', ['a real must-see', 'an absolute must-see']],
    ]),

  P('study-tech', '💡', '#16a34a', 'Study & technology', 'For Part 2 opinions: online learning, phones, AI, exams and screen time.',
    [['2', 'ai-tools-students'], ['2', 'exams-measure-ability'], ['1.2', 'evening-classes-online']],
    [
      ['distraction', 'noun', 'B2', 'neutral', 'something that takes your attention away', 'chalg‘ituvchi narsa', 'For many students, phones are a constant distraction.', ['a constant distraction', 'a major distraction']],
      ['self-discipline', 'noun', 'B2', 'neutral', 'the ability to make yourself work hard', 'o‘z-o‘zini tartibga solish (intizom)', 'Online courses require a lot of self-discipline.', ['require self-discipline', 'lack self-discipline']],
      ['flexible', 'adjective', 'B1', 'neutral', 'easy to change to fit your needs', 'moslashuvchan', 'Online lessons are more flexible than classes at a centre.', ['a flexible schedule', 'flexible hours']],
      ['face-to-face', 'adjective', 'B1', 'neutral', 'with people in the same place', 'yuzma-yuz', 'Face-to-face lessons help shy students to speak more.', ['face-to-face classes', 'face-to-face communication']],
      ['rely on', 'verb', 'B2', 'neutral', 'need something and trust it', '…ga tayanmoq', 'Students should not rely on AI to write their essays.', ['rely heavily on', 'rely on technology']],
      ['drawback', 'noun', 'B2', 'formal', 'a disadvantage', 'kamchilik', 'The main drawback of e-books is that they tire your eyes.', ['a major drawback', 'the main drawback']],
      ['benefit', 'noun / verb', 'B1', 'neutral', 'an advantage; to be good for someone', 'foyda; foyda keltirmoq', 'Learning a second language has many benefits.', ['a huge benefit', 'benefit from something']],
      ['outweigh', 'verb', 'B2', 'formal', 'be more important than', '…dan ustun bo‘lmoq', 'In my view, the advantages clearly outweigh the disadvantages.', ['far outweigh', 'outweigh the risks']],
      ['essential', 'adjective', 'B1', 'neutral', 'very important and necessary', 'juda muhim, zarur', 'Good time management is essential for success.', ['absolutely essential', 'essential skills']],
      ['enhance', 'verb', 'C1', 'formal', 'make something better', 'yaxshilamoq, oshirmoq', 'Technology can enhance learning if it is used wisely.', ['enhance your skills', 'enhance the experience']],
      ['critical thinking', 'noun', 'B2', 'neutral', 'thinking carefully and judging ideas', 'tanqidiy fikrlash', 'Most exams do not really measure critical thinking.', ['develop critical thinking', 'critical thinking skills']],
      ['screen time', 'noun', 'B1', 'neutral', 'time spent looking at phones or computers', 'ekran vaqti (telefon va kompyuterga sarflangan vaqt)', 'Parents should limit their children’s screen time.', ['limit screen time', 'reduce screen time']],
      ['keep up with', 'phrase', 'B2', 'neutral', 'learn or move as fast as others or as changes happen', '…dan ortda qolmaslik', 'It is hard for older people to keep up with new technology.', ['keep up with changes', 'keep up with classmates']],
      ['a waste of time', 'phrase', 'B1', 'informal', 'not useful at all', 'vaqtni behuda sarflash', 'Honestly, some homework is just a waste of time.', ['a complete waste of time', 'a total waste of time']],
    ]),
];

export const findPack = (id) => WRITING_PACKS.find((p) => p.id === id);

// The Function Phrase Bank: phrases by job. Each phrase: [text, register, level].
// Use them as building blocks: the official rules give band 1 to memorised, copied answers.
const G = (id, emoji, job, part, tip, uz, items) => ({
  id,
  emoji,
  job,
  part,
  tip,
  uz,
  items: items.map(([text, register, level]) => ({ text, register, level })),
});

export const PHRASE_BANK = [
  G('open-formal', '📨', 'Opening a formal email', '1.2', 'Say why you are writing in the first sentence.', 'Birinchi gapdayoq nega yozayotganingizni ayting.', [
    ['I am writing to…', 'formal', 'B1'],
    ['I am writing with regard to…', 'formal', 'B2'],
    ['I am writing in response to your email about…', 'formal', 'B2'],
    ['Thank you for your email about…', 'formal', 'B1'],
  ]),
  G('open-informal', '👋', 'Opening an informal email', '1.1', 'Sound friendly and react to your friend’s news first.', 'Do‘stona yozing va avval do‘stingizning yangiligiga munosabat bildiring.', [
    ['Thanks for your message!', 'informal', 'B1'],
    ['It was great to hear from you.', 'informal', 'B1'],
    ['Sorry I haven’t written for ages.', 'informal', 'B1'],
    ['Guess what?', 'informal', 'B1'],
    ['Just a quick message to say…', 'informal', 'B1'],
  ]),
  G('feelings', '💬', 'Saying how you feel', 'both', 'Name the feeling and the reason together.', 'His-tuyg‘uni va uning sababini birga ayting.', [
    ['I was disappointed to learn that…', 'formal', 'B2'],
    ['I was delighted to hear that…', 'formal', 'B2'],
    ['I was really upset when…', 'informal', 'B1'],
    ['I was over the moon when…', 'informal', 'B2'],
    ['I can’t believe that…', 'informal', 'B1'],
  ]),
  G('complain', '😠', 'Complaining', '1.2', 'Stay polite: facts first, then what you want.', 'Xushmuomala bo‘ling: avval faktlar, keyin nima istashingiz.', [
    ['I would like to complain about…', 'formal', 'B1'],
    ['I am not satisfied with…', 'formal', 'B1'],
    ['I find it unacceptable that…', 'formal', 'B2'],
    ['To make matters worse,…', 'neutral', 'B2'],
  ]),
  G('request', '🙏', 'Asking for something', 'both', 'Formal requests use “would” and “could”.', 'Rasmiy iltimoslarda “would” va “could” ishlatiladi.', [
    ['I would be grateful if you could…', 'formal', 'B2'],
    ['I would appreciate it if you could…', 'formal', 'B2'],
    ['Could you please let me know…?', 'formal', 'B1'],
    ['Could you do me a favour and…?', 'informal', 'B1'],
  ]),
  G('suggest', '💡', 'Suggesting', 'both', 'Give a reason after every suggestion.', 'Har bir taklifdan keyin sababini ayting.', [
    ['I would like to suggest that…', 'formal', 'B2'],
    ['Perhaps you could consider…', 'formal', 'B2'],
    ['It might be a good idea to…', 'neutral', 'B2'],
    ['Why don’t you…?', 'informal', 'B1'],
    ['How about…?', 'informal', 'B1'],
  ]),
  G('offer', '🤝', 'Offering to help', 'both', 'Say exactly what you can do.', 'Aynan nima qila olishingizni ayting.', [
    ['I would be happy to help with…', 'formal', 'B1'],
    ['Please let me know if I can be of any help.', 'formal', 'B2'],
    ['I’d love to give you a hand with…', 'informal', 'B1'],
    ['Count me in!', 'informal', 'B2'],
  ]),
  G('refuse', '🙅', 'Saying no politely', 'both', 'Say sorry, give a reason, offer something else.', 'Uzr so‘rang, sababini ayting, boshqa variant taklif qiling.', [
    ['I am afraid I will not be able to…', 'formal', 'B2'],
    ['Unfortunately, I have to…', 'neutral', 'B1'],
    ['I’m really sorry, but I can’t make it.', 'informal', 'B1'],
  ]),
  G('opinion', '🗣️', 'Giving your opinion', '2', 'Part 2: give your opinion clearly in the first paragraph.', '2-qism: fikringizni birinchi xatboshidayoq aniq ayting.', [
    ['In my opinion,…', 'neutral', 'B1'],
    ['From my point of view,…', 'neutral', 'B1'],
    ['It seems to me that…', 'neutral', 'B2'],
    ['I firmly believe that…', 'formal', 'B2'],
  ]),
  G('concede', '⚖️', 'Showing the other side', '2', 'Show the other view, then answer it.', 'Qarama-qarshi fikrni ko‘rsating, keyin unga javob bering.', [
    ['It is true that…, but…', 'neutral', 'B2'],
    ['While some people argue that…, I believe…', 'formal', 'B2'],
    ['Some may say that…; however,…', 'neutral', 'B2'],
    ['Admittedly,…', 'formal', 'C1'],
  ]),
  G('examples', '🔎', 'Reasons and examples', 'both', 'Every point needs a reason or an example.', 'Har bir fikrga sabab yoki misol kerak.', [
    ['This is mainly because…', 'neutral', 'B1'],
    ['For instance,…', 'neutral', 'B1'],
    ['A good example of this is…', 'neutral', 'B2'],
    ['As a result,…', 'neutral', 'B2'],
  ]),
  G('close-formal', '✅', 'Closing a formal email', '1.2', '“Yours faithfully” after “Dear Sir or Madam”; “Yours sincerely” after a name.', '“Dear Sir or Madam” dan keyin “Yours faithfully”; ism bilan murojaatdan keyin “Yours sincerely”.', [
    ['I look forward to hearing from you.', 'formal', 'B1'],
    ['Thank you in advance for your help.', 'formal', 'B2'],
    ['I hope this matter can be resolved quickly.', 'formal', 'B2'],
    ['Yours faithfully,', 'formal', 'B1'],
    ['Yours sincerely,', 'formal', 'B1'],
  ]),
  G('close-informal', '💌', 'Closing an informal email', '1.1', 'End warmly; no “Yours faithfully” to a friend!', 'Iliq yakunlang; do‘stga “Yours faithfully” yozilmaydi!', [
    ['Write back soon!', 'informal', 'B1'],
    ['Can’t wait to see you!', 'informal', 'B1'],
    ['Take care,', 'informal', 'B1'],
    ['Best wishes,', 'neutral', 'B1'],
  ]),
];

// Linker ladder: climb from B1 to C1. [linker, job]
export const LINKER_JOBS = {
  add: { label: 'adding', uz: 'qo‘shish' },
  contrast: { label: 'contrast', uz: 'qarama-qarshilik' },
  reason: { label: 'reason', uz: 'sabab' },
  result: { label: 'result', uz: 'natija' },
  example: { label: 'example', uz: 'misol' },
  order: { label: 'order', uz: 'tartib' },
  conclude: { label: 'conclusion', uz: 'xulosa' },
};

export const LINKER_LADDER = [
  { level: 'B1', note: 'Simple and safe. Use them correctly first.', uz: 'Oddiy va xavfsiz. Avval ularni to‘g‘ri ishlatishni o‘rganing.', items: [
    ['and', 'add'], ['also', 'add'], ['but', 'contrast'], ['because', 'reason'], ['so', 'result'], ['for example', 'example'], ['first', 'order'], ['then', 'order'],
  ] },
  { level: 'B2', note: 'These show the examiner that your ideas are connected.', uz: 'Bular imtihonchiga fikrlaringiz bog‘langanini ko‘rsatadi.', items: [
    ['in addition', 'add'], ['moreover', 'add'], ['however', 'contrast'], ['although', 'contrast'], ['on the other hand', 'contrast'], ['therefore', 'result'], ['as a result', 'result'], ['for instance', 'example'], ['to sum up', 'conclude'],
  ] },
  { level: 'C1', note: 'Use one or two, naturally. Too many sounds memorised.', uz: 'Bir-ikkitasini tabiiy ishlating. Juda ko‘p bo‘lsa, yodlangandek eshitiladi.', items: [
    ['furthermore', 'add'], ['nevertheless', 'contrast'], ['whereas', 'contrast'], ['owing to', 'reason'], ['consequently', 'result'], ['hence', 'result'], ['to illustrate', 'example'], ['on balance', 'conclude'],
  ] },
];
