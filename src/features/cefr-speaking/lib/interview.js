// Job Interview (spec S15 · Part 2: "Sit across from the manager. Tell short stories about yourself. Past
// tenses and details win the job."). Plain rules, checked in interview.test.js.
// 4 questions from real Part 2 cards, 40 s each. Each answer earns up to 30 impression points:
//   a full story (25+ words) 8 · a short one (12+) 4
//   past-tense verbs: 3 each, up to 4 different (12)
//   a time detail ("two years ago", "last summer", "in 2023"…) 5
//   how you felt or what you learned 5
// Impression = points out of 120 as a %, and 60% gets the job.
import { wordCount, wordList } from '../../games/lib/checks.js';

export const QUESTIONS = 4;
export const SECONDS = 40;
export const MAX_PER_ANSWER = 30;
export const HIRED_AT = 60;

export const JOBS = [
  { id: 'barista', name: 'Café barista', place: 'Samarkand Coffee House', icon: '☕' },
  { id: 'guide', name: 'Tour guide', place: 'Silk Road Tours', icon: '🧭' },
  { id: 'it', name: 'IT helper', place: 'Tashkent Tech Hub', icon: '💻' },
  { id: 'teacher', name: 'Teacher’s assistant', place: 'Bright Future School', icon: '📚' },
];

const IRREGULAR = new Set(
  'was were had did went made took saw got came gave found felt said told met knew thought left began became brought bought taught won lost spent ran wrote sat stood understood kept heard paid sent built forgot chose drove ate drank flew grew hid held led meant put rode rang rose sang sold shut slept spoke stole swam threw woke wore'.split(' '),
);
// -ed words that are usually not past-tense verbs in these answers.
const NOT_VERBS = new Set(['need', 'red', 'bed', 'shed', 'speed', 'seed', 'feed', 'hundred', 'indeed', 'interested', 'bored', 'tired', 'excited', 'married', 'used']);

/** The different past-tense verbs in an answer (regular -ed and common irregular ones). */
export function pastVerbs(text) {
  const out = [];
  for (const w of wordList(text)) {
    const v = w.replace(/'s$/, '');
    if ((IRREGULAR.has(v) || (v.length > 4 && v.endsWith('ed') && !NOT_VERBS.has(v))) && !out.includes(v)) out.push(v);
  }
  return out;
}

const TIME = /\b(\d{4}|ago|last (year|month|week|summer|winter|spring|autumn|time)|when i was|at the age of|yesterday|in (january|february|march|april|may|june|july|august|september|october|november|december)|a few (years|months|weeks)|one day|once)\b/i;
const FEEL = /\b(i (felt|feel|was (so |very |really )?(happy|proud|nervous|scared|surprised|sad|excited|glad))|i (learned|learnt|realised|realized|understood)|it taught me|in the end|since then|that'?s why)\b/i;

/** One answer: { points, words, past: [...], time, feeling, full }. */
export function answerPoints(text) {
  const words = wordCount(text);
  const past = pastVerbs(text);
  const time = TIME.test(text);
  const feeling = FEEL.test(text);
  const full = words >= 25;
  const points = (full ? 8 : words >= 12 ? 4 : 0) + Math.min(4, past.length) * 3 + (time ? 5 : 0) + (feeling ? 5 : 0);
  return { points, words, past, time, feeling, full };
}

/** Impression so far, 0–100: points out of what all 4 answers could earn. */
export const impression = (answers) => Math.round((answers.reduce((s, a) => s + a.points, 0) / (QUESTIONS * MAX_PER_ANSWER)) * 100);
export const hired = (answers) => impression(answers) >= HIRED_AT;

/** The manager's face for one answer. */
export const reaction = (a) => (a.points >= 20 ? 'happy' : a.points >= 10 ? 'neutral' : 'unsure');

/** One tip: the biggest thing missing from an answer. */
export function interviewTip(a) {
  if (a.words < 12) return 'Tell a real story: 25 words or more, with a beginning and an end.';
  if (a.past.length < 2) return 'Tell it in the past: “I went…”, “we decided…”, “it was…”.';
  if (!a.time) return 'Add when it happened: “two years ago”, “last summer”.';
  if (!a.feeling) return 'Finish with how you felt or what you learned: “In the end, I learned…”.';
  if (!a.full) return 'Add one more detail to make it a full story.';
  return 'A great story: past tenses, a time, and how you felt.';
}
