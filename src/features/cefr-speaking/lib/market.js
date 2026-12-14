// Market Day (spec S15: "Sell at the bazaar. Buyers ask quick questions. Full answers earn coins, short
// ones make them walk away."). Part 1.1. Plain rules, checked in market.test.js.
//   a word or two      → the buyer walks away, 0 coins, the streak ends
//   a short answer     → 1 coin
//   a full sentence    → 3 coins
//   + a reason/example → +2 (a tip)
//   answered quickly   → +1 (more than half the patience left)
//   3 good answers in a row → coins ×2 while the streak lasts
// A good day = 15 coins (the game's target).
import { wordCount } from '../../games/lib/checks.js';

export const BUYERS = 6;
export const PATIENCE = 14; // seconds a buyer waits
export const TARGET = 15;
export const STREAK_AT = 3;
export const FULL = 6;
const REASON = /\b(because|so|since|that'?s why|for example|for instance|such as|which|when|although|but|as a result)\b/i;

/** The buyers of the day (names the students know; colours from the design). */
export const PEOPLE = [
  { name: 'Dilnoza opa', coat: '#B9B0FF', scarf: '#FFC928' },
  { name: 'Aziz aka', coat: '#7CC3EA', scarf: '#FF7A66' },
  { name: 'Madina', coat: '#FF9F90', scarf: '#2DD4BF' },
  { name: 'Bobur', coat: '#5EEAD4', scarf: '#B9B0FF' },
  { name: 'Lola', coat: '#FFC928', scarf: '#7CC3EA' },
  { name: 'Timur aka', coat: '#F7B538', scarf: '#E05A62' },
];

/**
 * One sale. text = what the student said; left = share of the buyer's patience still left (0–1);
 * streak = good answers in a row before this one.
 * Returns { coins, mood: 'happy' | 'ok' | 'leaves', good, reason, quick, double, streak }.
 */
export function sale(text, left, streak = 0) {
  const n = wordCount(text);
  if (n < 3) return { coins: 0, mood: 'leaves', good: false, reason: false, quick: false, double: false, streak: 0 };
  if (n < FULL) return { coins: 1, mood: 'ok', good: false, reason: false, quick: false, double: false, streak: 0 };
  const reason = REASON.test(text);
  const quick = left > 0.5;
  const nowStreak = streak + 1;
  const double = nowStreak >= STREAK_AT;
  const base = 3 + (reason ? 2 : 0) + (quick ? 1 : 0);
  return { coins: double ? base * 2 : base, mood: 'happy', good: true, reason, quick, double, streak: nowStreak };
}

/** The day's result: { coins, sold, left: buyers who walked away, best: the biggest sale, target }. */
export function dayResult(sales) {
  const coins = sales.reduce((s, x) => s + x.coins, 0);
  const best = sales.reduce((b, x) => (!b || x.coins > b.coins ? x : b), null);
  return { coins, sold: sales.filter((x) => x.coins > 0).length, left: sales.filter((x) => x.mood === 'leaves').length, best, target: coins >= TARGET };
}

/** What the buyer says back (short, friendly, with the reason for the coins). */
export function buyerLine(s) {
  if (s.mood === 'leaves') return 'Hmm… no answer? I will try the next stall.';
  if (s.mood === 'ok') return 'Okay… one coin. A full sentence and I would buy more!';
  if (s.reason) return 'A full answer with a reason. I will take three! Here is a tip.';
  return 'A full answer, thank you! Add “because…” next time for a tip.';
}
