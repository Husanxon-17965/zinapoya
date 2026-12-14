// Airport (spec S15 · Part 1.1 real moments: "Check in, pass security, find your gate. Every clear answer
// moves you on; a missing word misses the plane."). Plain rules, checked in airport.test.js.
// 4 checkpoints × 2 questions: one airport question and one real Part 1.1 question. One boarding clock for
// the whole trip (150 s). A clear answer = a full sentence about you (5+ words with I / my / we / me…).
// An unclear one is asked again; after 2 misses the staff help you through, but it costs 15 s.
// Reach the gate before the clock ends to fly: ★★★ with 60+ s left, ★★ with 30+, else ★.
import { wordCount } from '../../games/lib/checks.js';

export const BOARDING = 150; // seconds for the whole trip
export const PENALTY = 15; // seconds lost when the staff have to help
export const MAX_TRIES = 2;
export const MIN_WORDS = 5;

/** The checkpoints, each with its airport question (the second question comes from the Part 1.1 bank). */
export const CHECKPOINTS = [
  { id: 'checkin', name: 'Check-in', staff: 'Check-in agent', colour: '#7CC3EA', ask: 'Good morning! Where are you flying today, and why?' },
  { id: 'security', name: 'Security', staff: 'Security officer', colour: '#5EEAD4', ask: 'Is this your bag? What did you pack for this trip?' },
  { id: 'passport', name: 'Passport control', staff: 'Passport officer', colour: '#B9B0FF', ask: 'How long will you stay there, and where will you stay?' },
  { id: 'gate', name: 'Gate', staff: 'Gate agent', colour: '#FFC928', ask: 'Your seat is by the window. Do you like flying? Why or why not?' },
];

export const DESTINATIONS = ['Istanbul', 'Dubai', 'Seoul', 'London', 'Kuala Lumpur', 'Moscow'];

const ABOUT_ME = /\b(i|i'm|i've|i'll|i'd|my|me|mine|we|we're|our|us)\b/i;

/** Is this a clear answer? { ok, words, aboutMe, reason }. */
export function clearAnswer(text) {
  const words = wordCount(text);
  const aboutMe = ABOUT_ME.test(text);
  return { ok: words >= MIN_WORDS && aboutMe, words, aboutMe, reason: /\b(because|so|since|that'?s why)\b/i.test(text) };
}

/** What the staff say back to an unclear answer. */
export function askAgain(a) {
  if (a.words === 0) return 'Sorry, I did not hear you. Could you answer, please?';
  if (a.words < MIN_WORDS) return 'Sorry, could you say that in a full sentence?';
  return 'Sorry, could you tell me about yourself? Start with “I…” or “My…”.';
}

/** Stars for a made flight, from the seconds left on the boarding clock. */
export const stars = (left) => (left >= 60 ? 3 : left >= 30 ? 2 : 1);

/** The trip's result: { flew, left, stars }. */
export function tripResult(done, left) {
  const flew = done >= CHECKPOINTS.length * 2 && left > 0;
  return { flew, left: Math.max(0, Math.round(left)), stars: flew ? stars(left) : 0 };
}
