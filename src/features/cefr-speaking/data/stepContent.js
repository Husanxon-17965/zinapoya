// What happens inside a step (mock content until the backend chooses it).
// - "Learn words" steps: 6 WordItems each (spec 5), written for B1 learners.
// - "Exam questions" steps: REAL questions from the site's question bank (features/speaking/data),
//   with the real exam timings. Part 1.1 = 3 questions; Part 1.2 = the 3 picture questions;
//   Part 2 = one card with its 3 questions; Part 3 = one statement with For and Against.
import { PART1_1 } from '../../speaking/data/part1_1.js';
import { PART1_2 } from '../../speaking/data/part1_2.js';
import { PART2 } from '../../speaking/data/part2.js';
import { PART3 } from '../../speaking/data/part3.js';
import { TIMING } from '../../speaking/data/parts.js';

const w = (id, shelf, text, meaning, example, tip, parts) => ({ id, shelf, text, meaning, example, tip, level: 'B1', parts, status: 'new' });

/** Words for each "Learn words" step, by step number. */
export const WORD_SETS = {
  1: [
    w('dr1', 'topic', 'a busy schedule', 'a day with many things to do', 'I have a busy schedule on Mondays: classes, work and the gym.', 'Say it as one idea: a BU-zy SHED-yool.', ['1.1']),
    w('dr2', 'phrasal', 'get up', 'to leave your bed in the morning', 'On weekdays I get up at half past six.', 'Past form: got up.', ['1.1']),
    w('dr3', 'topic', 'commute', 'the trip to work or school and back', 'My commute takes about forty minutes by metro.', 'Say it: kuh-MYOOT. It is also a verb: I commute by bus.', ['1.1']),
    w('dr4', 'phrasal', 'unwind', 'to relax after you have been busy', 'In the evening I unwind with a short walk.', 'Say it: un-WINED. Past form: unwound.', ['1.1']),
    w('dr5', 'collocation', 'right after class', 'immediately when the lesson ends', 'Right after class, I go to my part-time job.', 'Good at the start of a sentence.', ['1.1']),
    w('dr6', 'collocation', 'look after myself', 'to keep myself healthy and happy', 'I try to look after myself, so I sleep eight hours.', 'After “try to”, use the base form: try to look after.', ['1.1', '3']),
  ],
  9: [
    w('tr1', 'topic', 'itinerary', 'a plan of where you will go on a trip, and when', 'Our itinerary had three cities in five days, so it was quite tiring.', 'Say it: eye-TIN-uh-rer-ee', ['2']),
    w('tr2', 'phrasal', 'look forward to', 'to feel happy about something that will happen', 'I’m really looking forward to my summer holiday in Samarkand.', 'After it: a noun or an -ing verb. “look forward to meeting”', ['1.1', '2']),
    w('tr3', 'topic', 'get used to', 'to slowly feel normal about something new', 'It took me a month to get used to the new city.', 'After it: a noun or an -ing verb. “get used to living”', ['2']),
    w('tr4', 'collocation', 'a strong impression', 'a feeling or memory that stays with you', 'The old town left a strong impression on me.', 'Use “leave” with it: leave a strong impression on someone.', ['2']),
    w('tr5', 'topic', 'unfamiliar', 'new to you; you do not know it well', 'Everything felt unfamiliar in the first week.', 'Opposite: familiar. Say it: un-fuh-MIL-ee-er.', ['2', '1.2']),
    w('tr6', 'linking', 'at first', 'at the beginning (things changed later)', 'At first I felt lonely, but then I made friends.', 'Good for stories: at first… then… in the end…', ['2']),
  ],
  17: [
    w('te1', 'topic', 'automation', 'when machines do work that people used to do', 'Automation has changed many factory jobs.', 'Say it: aw-tuh-MAY-shun.', ['3']),
    w('te2', 'linking', 'on the other hand', 'used to give the opposite side of an idea', 'Cities have more jobs. On the other hand, life there is expensive.', 'Start a new sentence with it.', ['3']),
    w('te3', 'topic', 'reliable', 'something or someone you can trust to work well', 'Buses here are cheap, but they are not always reliable.', 'Opposite: unreliable.', ['3', '1.1']),
    w('te4', 'collocation', 'take over', 'to start doing a job that someone else did', 'Some people fear that robots will take over their jobs.', 'Past form: took over.', ['3']),
    w('te5', 'linking', 'whereas', 'used to show how two things are different', 'The first picture shows a busy city, whereas the second one is very calm.', 'Use it in the middle of one sentence.', ['1.2', '3']),
    w('te6', 'structure', 'it depends on', 'the answer changes because of something', 'It depends on how we use the technology.', 'Follow it with a noun or a “how / what” clause.', ['3']),
  ],
};

/** The new words of a block = the words of its "Learn words" step (block 0 → step 1, block 1 → step 9…). */
export const blockWords = (blockIndex) => WORD_SETS[blockIndex * 8 + 1] || [];

const p11 = (text) => ({ kind: 'question', prompt: text, ...TIMING.p11 });
const byTopic = (topic, ids) => ids.map((i) => PART1_1.filter((q) => q.topic === topic)[i]).filter(Boolean).map((q) => p11(q.text));

function pictures(set) {
  return [
    { kind: 'pictures', prompt: set.q4, image: set.image, ...TIMING.p12q4 },
    { kind: 'question', prompt: set.q5, image: set.image, ...TIMING.p12q56 },
    { kind: 'question', prompt: set.q6, image: set.image, ...TIMING.p12q56 },
  ];
}
const card = (c) => [{ kind: 'card', prompt: c.questions[0], bullets: c.questions, title: c.title, image: c.image, ...TIMING.p2 }];
const debate = (d) => [{ kind: 'debate', prompt: d.statement, for: d.for, against: d.against, ...(TIMING.p3 || TIMING.p2) }];
const find = (list, test) => list.find(test) || list[0];

/** The questions of each "Exam questions" step, by step number. */
export const SPEAK_SETS = {
  2: { part: '1.1', items: byTopic('daily', [0, 1, 2]) },
  6: { part: '1.2', items: pictures(find(PART1_2, (s) => /office/i.test(s.title))) },
  10: { part: '2', items: card(find(PART2, (c) => /new environment/i.test(c.title))) },
  14: { part: '2', items: card(find(PART2, (c) => /family tradition/i.test(c.title))) },
  18: { part: '3', items: debate(find(PART3, (d) => /^AI will replace/i.test(d.statement))) },
  22: { part: '3', items: debate(find(PART3, (d) => /private cars/i.test(d.statement))) },
};

/**
 * New question sets on the same topic for retries (spec 4.4: "a retry uses a new question set on
 * the same topic"). Try 2 gets the first one, try 3 the second, then they take turns.
 */
const freeQ = (i) => p11(PART1_1.filter((q) => q.topic === 'free')[i].text);
export const SPEAK_RETRY = {
  2: [
    { part: '1.1', items: byTopic('daily', [3, 4, 5]) },
    { part: '1.1', items: [...byTopic('daily', [6, 7]), freeQ(2)] },
  ],
  6: [
    { part: '1.2', items: pictures(find(PART1_2, (s) => /online vs classroom/i.test(s.title))) },
    { part: '1.2', items: pictures(find(PART1_2, (s) => /city vs countryside/i.test(s.title))) },
  ],
  10: [
    { part: '2', items: card(find(PART2, (c) => /new skill/i.test(c.title))) },
    { part: '2', items: card(find(PART2, (c) => /independent decision/i.test(c.title))) },
  ],
  14: [
    { part: '2', items: card(find(PART2, (c) => /traditional occasion/i.test(c.title))) },
    { part: '2', items: card(find(PART2, (c) => /special meal/i.test(c.title))) },
  ],
  18: [
    { part: '3', items: debate(find(PART3, (d) => /^Smartphones should be banned/i.test(d.statement))) },
    { part: '3', items: debate(find(PART3, (d) => /^Online education/i.test(d.statement))) },
  ],
  22: [
    { part: '3', items: debate(find(PART3, (d) => /^Electric cars/i.test(d.statement))) },
    { part: '3', items: debate(find(PART3, (d) => /^Public transport should be free/i.test(d.statement))) },
  ],
};

/** The question set of a run: variant 0 = the step's first set, 1+ = the retry sets in turn. */
export function speakSetFor(n, variant = 0) {
  const retries = SPEAK_RETRY[n] || [];
  if (!variant || !retries.length) return SPEAK_SETS[n];
  return retries[(variant - 1) % retries.length];
}

/** Model answers for the "Listen to a model answer" fix (spec S19): one per exam step, using the block's words. */
export const MODEL_ANSWERS = {
  2: {
    question: 'Do you get up early or late?',
    text: 'I usually get up early, at around half past six, because I have a busy schedule. My commute takes about forty minutes, so I need time for breakfast first. At the weekend, though, I sleep until nine and unwind with a long breakfast.',
  },
  6: {
    question: 'What do you see in these pictures?',
    text: 'The first picture shows people working in a busy office, whereas the second one shows a man working at home. In the office there is no commute to avoid, but colleagues are close by. At home he can look after himself better, for example by taking a short walk right after a meeting.',
  },
  10: {
    question: 'Describe a time when you had to adapt to a new environment.',
    text: 'Two years ago I moved to Tashkent to study. At first everything felt unfamiliar: the streets, the metro, even the food. I was really looking forward to the move, but it took me about a month to get used to living alone. The city left a strong impression on me, and in the end I realised that I had become much more independent.',
  },
  14: {
    question: 'Describe a cultural or family tradition that you enjoy.',
    text: 'In my family, we celebrate Navruz together every spring. At first it was just a holiday for me, but now I really look forward to it. My grandmother cooks sumalak all night, and everyone helps. It always leaves a strong impression on our guests, because the whole street joins in.',
  },
  18: {
    question: 'AI will replace jobs rather than create more opportunities.',
    text: 'Some people believe that automation will take over many jobs. On the one hand, machines are fast and reliable, so factories need fewer workers. On the other hand, new jobs appear, for example in programming and data. Personally, I think it depends on how we use the technology, whereas the fear of losing every job is too strong.',
  },
  22: {
    question: 'Cities should limit private cars and promote cycling instead.',
    text: 'Some people believe that cities should limit private cars. On the one hand, fewer cars means cleaner air and less traffic. On the other hand, buses are not always reliable, so many people still need a car. Personally, I think it depends on the city: cycling works in a small town, whereas a big city needs better public transport first.',
  },
};

/** "Drill your biggest slip" (spec S19): 4 short tries of the move that was missing. */
export const DRILLS = {
  short: {
    slip: 'Your answers stopped after the first sentence. Add a reason and an example.',
    lines: [
      'I get up early because my classes start at eight.',
      'I like my commute because I can read on the metro.',
      'I unwind in the evening. For example, yesterday I went for a walk.',
      'I have a busy schedule. For example, on Monday I study and work.',
    ],
  },
  card: {
    slip: 'Your story needed more order. Use time words and say how you felt.',
    lines: [
      'It happened two years ago, when I moved to a new city.',
      'At first I felt lonely, but then I made new friends.',
      'After a few weeks, I got used to the busy streets.',
      'In the end, I realised that I had become more confident.',
    ],
  },
  debate: {
    slip: 'You gave one side only. Give both sides, then your own opinion.',
    lines: [
      'Some people believe that cars should be limited in cities.',
      'On the one hand, it would make the air much cleaner.',
      'On the other hand, buses are not always reliable.',
      'Personally, I think it depends on the city.',
    ],
  },
};

/** The warm-up before a hard exam step (spec 4.4): one easy Part 1.1 question, more time, a lower pass mark. */
export const WARMUP_PASS = 30; // the A2 step pass score (spec 4.3)
export function warmupQuestion(blockIndex) {
  const pick = [
    ['daily', 3],
    ['free', 9],
    ['media', 9],
  ][blockIndex] || ['daily', 3];
  const q = PART1_1.filter((x) => x.topic === pick[0])[pick[1]];
  return { kind: 'question', prompt: q.text, prep: 10, speak: 30 };
}

/** What the examiner wants (spec S05): the same 3 moves for every short answer. */
export const EXAMINER_WANTS = {
  short: [
    ['Answer in the first sentence.', '“On a typical day, I…”'],
    ['Add a reason.', '“…because my classes start early.”'],
    ['Add a quick example.', '“For example, yesterday I…”'],
  ],
  card: [
    ['Answer all three questions on the card.', 'Use them as your plan.'],
    ['Tell it like a story.', '“It happened two years ago, when I…”'],
    ['Finish with how you felt.', '“In the end, I realised that…”'],
  ],
  debate: [
    ['Say what the topic is.', '“Some people believe that…”'],
    ['Give both sides with linking words.', '“On the one hand… On the other hand…”'],
    ['End with your own opinion.', '“Personally, I think…”'],
  ],
};

// ---- Mock AI feedback (labelled as a sample on screen until the real AI is connected) ----

/** Sample scores the mock "AI" gives a full answer. A very short answer gets a low score instead. */
const SAMPLE_SCORES = [47, 51, 49];
export function sampleScore(index, spokeRatio) {
  if (spokeRatio < 0.25) return 26;
  return SAMPLE_SCORES[index % SAMPLE_SCORES.length];
}

/** One sample feedback, written like the design (S07). */
export const SAMPLE_FEEDBACK = {
  transcript: [
    { good: 'Well, on a typical day' },
    ', I start my day by going to university. ',
    { wrong: 'After the university', right: 'After university' },
    ', I go to work. It is a ',
    { good: 'part-time job' },
    '. ',
    { wrong: 'I spend my time for teaching', right: 'I spend my time teaching' },
    ', ',
    { filler: 'uh' },
    ', because I have students who ',
    { good: 'want to improve their English' },
    '.',
  ],
  better:
    'Well, on a typical day I go to university in the morning. After university, I go to my part-time job: I spend my afternoons teaching English, because my students want to pass their exams. For example, yesterday I helped two of them with Part 2.',
  criteria: [
    { k: 'Fluency', v: 'Good', pct: 78, tone: 'good', note: 'Fast and steady. You kept talking the whole time.' },
    { k: 'Grammar', v: 'Okay', pct: 56, tone: 'ok', note: '2 small slips with “the” and “for”.' },
    { k: 'Vocabulary', v: 'Okay', pct: 60, tone: 'ok', note: 'Good phrases. Add 2 topic words.' },
  ],
  fixes: [
    { bad: 'After the university', good: 'After university', why: 'No “the” when you mean the place you study or work: at school, at work, after university.' },
    { bad: 'I spend my time for teaching', good: 'I spend my time teaching', why: 'spend time + -ing. No “for” in between.' },
  ],
  nextLevel: {
    tip: 'Add a reason and a quick example. Use this shape next time:',
    shape: 'On a typical day, I study in the morning, because my classes start early. For example, yesterday I was there by eight.',
  },
  stats: { words: 76, wpm: 163, fillers: 1, fixes: 2, strong: 3 },
  asks: ['Give me another example', 'Is “part-time job” formal?', 'How do I sound less nervous?'],
};
