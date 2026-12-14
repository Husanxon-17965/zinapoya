// Harbour Race (spec S15 · Part 1.2: "Race across the bay. Every comparing phrase, like 'whereas' or
// 'both', fills your sail."). Plain rules, checked in harbour.test.js.
// A race = one real picture set, 3 legs = its 3 questions (45 s, 30 s, 30 s). Talking moves the boat:
// each word a little (up to 60 a leg), each new comparing phrase a big push, a repeat a small one.
// The rival sails at a steady pace and is at 90 when the race ends: beat it to the finish (100).
import { wordCount } from '../../games/lib/checks.js';

export const FINISH = 100;
export const RIVAL_AT_END = 90;
export const WORD = 0.35;
export const WORD_CAP = 60;
export const NEW_PHRASE = 7;
export const AGAIN = 2;

/** Comparing phrases: [id shown on screen, pattern]. */
export const PHRASES = [
  ['both', /\bboth\b/gi],
  ['whereas', /\bwhereas\b/gi],
  ['while', /\bwhile\b/gi],
  ['however', /\bhowever\b/gi],
  ['on the other hand', /\bon the other hand\b/gi],
  ['in contrast', /\bin contrast\b/gi],
  ['unlike', /\bunlike\b/gi],
  ['similar', /\bsimilar(ly)?\b/gi],
  ['the same', /\bthe same\b/gi],
  ['different', /\bdifferen(t|ce)\b/gi],
  ['compared to', /\bcompared (to|with)\b/gi],
  ['-er than', /\b\w+er than\b/gi],
  ['more … than', /\b(more|less) \w+ than\b/gi],
  ['as … as', /\bas \w+ as\b/gi],
  ['in the first picture', /\bin the (first|second|other) picture\b/gi],
];

/** Each comparing phrase in a text and how many times: { id: count }. */
export function findPhrases(text) {
  const out = {};
  for (const [id, re] of PHRASES) {
    const n = (String(text || '').match(re) || []).length;
    if (n) out[id] = n;
  }
  return out;
}

/** How far one leg's answer sails: { distance, words, phrases: { id: count } }. */
export function legDistance(text) {
  const words = wordCount(text);
  const phrases = findPhrases(text);
  const counts = Object.values(phrases);
  const distance = Math.min(words, WORD_CAP) * WORD + counts.length * NEW_PHRASE + counts.reduce((s, n) => s + (n - 1), 0) * AGAIN;
  return { distance: Math.round(distance * 10) / 10, words, phrases };
}

/** Where the rival is after `elapsed` of `total` seconds of the race. */
export const rivalAt = (elapsed, total) => Math.min(RIVAL_AT_END, (Math.max(0, elapsed) / total) * RIVAL_AT_END);

/** 'win' | 'loss' after the race: you finish first if you reach 100, or are ahead of the rival at the end. */
export const raceResult = (you, rival = RIVAL_AT_END) => (you >= FINISH || you > rival ? 'win' : 'loss');
