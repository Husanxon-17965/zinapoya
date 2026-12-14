// Penalty Shootout (spec S15: "answer in a full sentence to shoot"). Plain rules, checked in penalty.test.js.
// You pick a corner, the whistle blows, and you answer a real Part 1.1 question in 10 seconds.
//   a word or two      → 'miss'  : the ball goes wide
//   a short answer     → 'weak'  : on target, but the keeper saves it if he guesses your side
//   a full sentence    → 'good'  : saved only if he guesses your side AND you aimed low
//   + a reason/example → 'power' : nobody saves it
// The bot takes 5 penalties too. More goals wins. A step's game target is 3 goals of 5 (spec 4.2).
import { wordCount } from '../../games/lib/checks.js';

export const KICKS = 5;
export const SECONDS = 10;
export const TARGET = 3;
export const FULL = 6; // words in a full sentence
/** Goal zones: 3 columns × 2 rows. col 0 left · 1 middle · 2 right; row 0 top · 1 bottom. */
export const ZONES = [0, 1, 2, 3, 4, 5].map((i) => ({ id: i, col: i % 3, row: Math.floor(i / 3) }));

const REASON = /\b(because|so|since|that'?s why|for example|for instance|such as|which|when|although|but|as a result)\b/i;

/** How good the shot is, from what the student said. */
export function shotQuality(text) {
  const n = wordCount(text);
  if (n < 3) return 'miss';
  if (n < FULL) return 'weak';
  if (REASON.test(text) || n >= 14) return 'power';
  return 'good';
}

/** Where the keeper dives: a column, from a random number 0–1. */
export const keeperColumn = (r) => Math.min(2, Math.floor(r * 3));

/** 'goal' | 'saved' | 'wide' for a shot of this quality into a zone, with the keeper in a column. */
export function kickResult(quality, zone, keeperCol) {
  if (quality === 'miss') return 'wide';
  if (quality === 'power') return 'goal';
  const guessed = ZONES[zone].col === keeperCol;
  if (quality === 'weak') return guessed ? 'saved' : 'goal';
  return guessed && ZONES[zone].row === 1 ? 'saved' : 'goal';
}

/** One line telling the student why, and what beats the keeper next time. */
export const WHY = {
  goal: { power: 'A full sentence with a reason: unstoppable.', good: 'A full sentence: on target and in.', weak: 'In, but only just. Say a full sentence next time.' },
  saved: { good: 'Good sentence, but he guessed your corner. Add a reason (“because…”) and nothing stops it.', weak: 'Too short: an easy save. Answer in a full sentence.' },
  wide: { miss: 'One or two words is not a shot. Answer in a full sentence.' },
};

/** The bot's penalty: scores with chance `skill` (from a random number 0–1). */
export const botKick = (r, skill = 0.6) => r < skill;

/** Final result: { you, bot, outcome: 'win' | 'draw' | 'loss', target: reached the step target }. */
export function matchResult(kicks) {
  const you = kicks.filter((k) => k.result === 'goal').length;
  const bot = kicks.filter((k) => k.bot).length;
  return { you, bot, outcome: you > bot ? 'win' : you === bot ? 'draw' : 'loss', target: you >= TARGET };
}
