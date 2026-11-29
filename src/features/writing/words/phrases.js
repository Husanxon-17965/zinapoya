// The Function Phrase Bank (plan 8.1): ready phrases by job, each with its register, level and an example in context.
// Use them as building blocks: the official rules give band 1 to memorised, copied answers. All our own text.

// Where each job sits in the text: the "email map" and the "post map" at the top of the page.
export const SECTIONS = [
  { id: 'open', emoji: '✉️', label: 'Start', uz: 'Boshlanish' },
  { id: 'body', emoji: '🧱', label: 'Main part', uz: 'Asosiy qism' },
  { id: 'opinion', emoji: '🗣️', label: 'Part 2 post', uz: '2-qism posti' },
  { id: 'close', emoji: '👋', label: 'Ending', uz: 'Yakun' },
];

// item: [phrase, register, level, example sentence that uses it]
const G = (id, emoji, section, job, part, tip, uz, items) => ({
  id,
  emoji,
  section,
  job,
  part,
  tip,
  uz,
  items: items.map(([text, register, level, example]) => ({ text, register, level, example })),
});

export const PHRASE_BANK = [
  G('greetings', '📮', 'open', 'Greeting', 'both', 'Formal: “Dear Sir or Madam,” or “Dear Mr Karimov,”. Informal: “Hi” + first name.', 'Rasmiy: “Dear Sir or Madam,” yoki “Dear Mr Karimov,”. Norasmiy: “Hi” + ism.', [
    ['Dear Sir or Madam,', 'formal', 'B1', 'Dear Sir or Madam, I am writing about my recent order.'],
    ['Dear Mr Karimov,', 'formal', 'B1', 'Dear Mr Karimov, thank you for your quick reply.'],
    ['Hi Aziz,', 'informal', 'B1', 'Hi Aziz, how are things with you?'],
    ['Hello everyone,', 'neutral', 'B1', 'Hello everyone, I have some news about our club.'],
  ]),
  G('open-formal', '📨', 'open', 'Opening a formal email', '1.2', 'Say why you are writing in the first sentence.', 'Birinchi gapdayoq nega yozayotganingizni ayting.', [
    ['I am writing to…', 'formal', 'B1', 'I am writing to ask about the new timetable.'],
    ['I am writing with regard to…', 'formal', 'B2', 'I am writing with regard to your advertisement for volunteers.'],
    ['I am writing in response to your email about…', 'formal', 'B2', 'I am writing in response to your email about the club renovation.'],
    ['Thank you for your email about…', 'formal', 'B1', 'Thank you for your email about the changes to the course.'],
    ['I recently stayed at / bought / took part in…', 'formal', 'B1', 'I recently stayed at your hotel for three nights.'],
  ]),
  G('open-informal', '👋', 'open', 'Opening an informal email', '1.1', 'Sound friendly and react to your friend’s news first.', 'Do‘stona yozing va avval do‘stingizning yangiligiga munosabat bildiring.', [
    ['Thanks for your message!', 'informal', 'B1', 'Thanks for your message! It was great to hear your news.'],
    ['It was great to hear from you.', 'informal', 'B1', 'It was great to hear from you. Sorry I didn’t reply sooner.'],
    ['Sorry I haven’t written for ages.', 'informal', 'B1', 'Sorry I haven’t written for ages. I’ve been so busy with exams!'],
    ['Guess what?', 'informal', 'B1', 'Guess what? Our club is closing for a whole month!'],
    ['Just a quick message to say…', 'informal', 'B1', 'Just a quick message to say thank you for the party.'],
    ['You won’t believe what happened!', 'informal', 'B1', 'You won’t believe what happened! The trip has been cancelled.'],
  ]),
  G('feelings', '💬', 'body', 'Saying how you feel', 'both', 'Name the feeling and the reason together.', 'His-tuyg‘uni va uning sababini birga ayting.', [
    ['I was disappointed to learn that…', 'formal', 'B2', 'I was disappointed to learn that the trip has been cancelled.'],
    ['I was delighted to hear that…', 'formal', 'B2', 'I was delighted to hear that the gym is getting new equipment.'],
    ['I must say I was surprised that…', 'formal', 'B2', 'I must say I was surprised that nobody informed us earlier.'],
    ['I was really upset when…', 'informal', 'B1', 'I was really upset when I heard the news.'],
    ['I was over the moon when…', 'informal', 'B2', 'I was over the moon when they chose me for the team!'],
    ['I can’t believe that…', 'informal', 'B1', 'I can’t believe that they cancelled it again!'],
  ]),
  G('complain', '😠', 'body', 'Complaining', '1.2', 'Stay polite: facts first, then what you want.', 'Xushmuomala bo‘ling: avval faktlar, keyin nima istashingiz.', [
    ['I would like to complain about…', 'formal', 'B1', 'I would like to complain about the service I received.'],
    ['I am not satisfied with…', 'formal', 'B1', 'I am not satisfied with the quality of the repair.'],
    ['I find it unacceptable that…', 'formal', 'B2', 'I find it unacceptable that I have to pay for delivery again.'],
    ['I have been waiting for… since…', 'formal', 'B2', 'I have been waiting for my refund since 3 May.'],
    ['To make matters worse,…', 'neutral', 'B2', 'To make matters worse, nobody answered my calls.'],
  ]),
  G('request', '🙏', 'body', 'Asking for something', 'both', 'Formal requests use “would” and “could”.', 'Rasmiy iltimoslarda “would” va “could” ishlatiladi.', [
    ['I would be grateful if you could…', 'formal', 'B2', 'I would be grateful if you could send me a full refund.'],
    ['I would appreciate it if you could…', 'formal', 'B2', 'I would appreciate it if you could reply by Friday.'],
    ['Could you please let me know…?', 'formal', 'B1', 'Could you please let me know when the club will reopen?'],
    ['I would like to know whether…', 'formal', 'B2', 'I would like to know whether I can keep my place.'],
    ['Could you do me a favour and…?', 'informal', 'B1', 'Could you do me a favour and save me a seat?'],
    ['Let me know if…', 'informal', 'B1', 'Let me know if you need any help with the move!'],
  ]),
  G('suggest', '💡', 'body', 'Suggesting', 'both', 'Give a reason after every suggestion.', 'Har bir taklifdan keyin sababini ayting.', [
    ['I would like to suggest that…', 'formal', 'B2', 'I would like to suggest that the club opens on Sundays too.'],
    ['Perhaps you could consider…', 'formal', 'B2', 'Perhaps you could consider offering online classes.'],
    ['It might be a good idea to…', 'neutral', 'B2', 'It might be a good idea to send members a weekly update.'],
    ['If I were you, I would…', 'neutral', 'B2', 'If I were you, I would ask for a refund.'],
    ['Why don’t you…?', 'informal', 'B1', 'Why don’t you join the photography club with me?'],
    ['How about…?', 'informal', 'B1', 'How about meeting at the cafe after class?'],
  ]),
  G('offer', '🤝', 'body', 'Offering to help', 'both', 'Say exactly what you can do.', 'Aynan nima qila olishingizni ayting.', [
    ['I would be happy to help with…', 'formal', 'B1', 'I would be happy to help with the decorations.'],
    ['I have experience of…, so I could…', 'formal', 'B2', 'I have experience of working with children, so I could help with the games.'],
    ['Please let me know if I can be of any help.', 'formal', 'B2', 'Please let me know if I can be of any help with the event.'],
    ['I’d love to give you a hand with…', 'informal', 'B1', 'I’d love to give you a hand with the move.'],
    ['Count me in!', 'informal', 'B2', 'A picnic on Saturday? Count me in!'],
  ]),
  G('refuse', '🙅', 'body', 'Saying no politely', 'both', 'Say sorry, give a reason, offer something else.', 'Uzr so‘rang, sababini ayting, boshqa variant taklif qiling.', [
    ['I am afraid I will not be able to…', 'formal', 'B2', 'I am afraid I will not be able to attend the meeting.'],
    ['Would it be possible to… instead?', 'formal', 'B2', 'Would it be possible to come on Monday instead?'],
    ['Unfortunately, I have to…', 'neutral', 'B1', 'Unfortunately, I have to work on Saturday.'],
    ['I’m really sorry, but I can’t make it.', 'informal', 'B1', 'I’m really sorry, but I can’t make it. Maybe next time?'],
  ]),
  G('opinion', '🗣️', 'opinion', 'Giving your opinion', '2', 'Give your opinion clearly in the first paragraph.', 'Fikringizni birinchi xatboshidayoq aniq ayting.', [
    ['In my opinion,…', 'neutral', 'B1', 'In my opinion, homework is still useful.'],
    ['From my point of view,…', 'neutral', 'B1', 'From my point of view, online classes are more flexible.'],
    ['It seems to me that…', 'neutral', 'B2', 'It seems to me that young people read less than before.'],
    ['I firmly believe that…', 'formal', 'B2', 'I firmly believe that every child should learn a craft.'],
    ['I am convinced that…', 'formal', 'C1', 'I am convinced that exams do not show real ability.'],
  ]),
  G('concede', '⚖️', 'opinion', 'Showing the other side', '2', 'Show the other view, then answer it.', 'Qarama-qarshi fikrni ko‘rsating, keyin unga javob bering.', [
    ['It is true that…, but…', 'neutral', 'B2', 'It is true that e-books are cheaper, but paper books are better for your eyes.'],
    ['While some people argue that…, I believe…', 'formal', 'B2', 'While some people argue that cars bring business, I believe they make the centre dangerous.'],
    ['Some may say that…; however,…', 'neutral', 'B2', 'Some may say that AI helps students; however, it can stop them thinking.'],
    ['Admittedly,…', 'formal', 'C1', 'Admittedly, studying abroad is expensive.'],
  ]),
  G('examples', '🔎', 'opinion', 'Reasons and examples', 'both', 'Every point needs a reason or an example.', 'Har bir fikrga sabab yoki misol kerak.', [
    ['This is mainly because…', 'neutral', 'B1', 'This is mainly because public transport is cheap.'],
    ['For instance,…', 'neutral', 'B1', 'For instance, my cousin learnt Korean from films.'],
    ['A good example of this is…', 'neutral', 'B2', 'A good example of this is the old city of Bukhara.'],
    ['From my own experience,…', 'neutral', 'B2', 'From my own experience, group study helps me remember more.'],
    ['As a result,…', 'neutral', 'B2', 'As a result, many students feel stressed.'],
  ]),
  G('conclude', '🏁', 'opinion', 'Concluding a post', '2', 'Repeat your opinion in new words. No new ideas here.', 'Fikringizni boshqa so‘zlar bilan takrorlang. Bu yerda yangi fikr kerak emas.', [
    ['To sum up,…', 'neutral', 'B1', 'To sum up, both options have clear benefits.'],
    ['That is why I think…', 'neutral', 'B1', 'That is why I think homework should stay.'],
    ['All things considered,…', 'neutral', 'B2', 'All things considered, I would choose a small town.'],
    ['On balance, I believe that…', 'formal', 'C1', 'On balance, I believe that uniforms do more good than harm.'],
  ]),
  G('close-formal', '✅', 'close', 'Closing a formal email', '1.2', '“Yours faithfully” after “Dear Sir or Madam”; “Yours sincerely” after a name.', '“Dear Sir or Madam” dan keyin “Yours faithfully”; ism bilan murojaatdan keyin “Yours sincerely”.', [
    ['I look forward to hearing from you.', 'formal', 'B1', 'Thank you for your time. I look forward to hearing from you.'],
    ['Thank you in advance for your help.', 'formal', 'B2', 'Thank you in advance for your help with this matter.'],
    ['I hope this matter can be resolved quickly.', 'formal', 'B2', 'I hope this matter can be resolved quickly, as I need the phone for work.'],
    ['Yours faithfully,', 'formal', 'B1', 'Dear Sir or Madam … Yours faithfully, Aziza Karimova'],
    ['Yours sincerely,', 'formal', 'B1', 'Dear Mr Brown … Yours sincerely, Aziza Karimova'],
  ]),
  G('close-informal', '💌', 'close', 'Closing an informal email', '1.1', 'End warmly; no “Yours faithfully” to a friend!', 'Iliq yakunlang; do‘stga “Yours faithfully” yozilmaydi!', [
    ['Write back soon!', 'informal', 'B1', 'That’s all my news for now. Write back soon!'],
    ['Can’t wait to see you!', 'informal', 'B1', 'The party is on Friday. Can’t wait to see you!'],
    ['Say hi to… for me.', 'informal', 'B1', 'Say hi to your family for me.'],
    ['Take care,', 'informal', 'B1', 'Take care, Aziz'],
    ['Best wishes,', 'neutral', 'B1', 'Best wishes, Aziza'],
  ]),
];

/** The part of a phrase that must appear in its example: up to the first "…" or "/", without end punctuation. */
export const phraseCore = (text) => text.split(/…|\//)[0].replace(/[\s.,!?;]+$/, '').trim();
