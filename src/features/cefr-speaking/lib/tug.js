// Debate Tug of War (spec S15 · Part 3: "One rope, two sides. Each strong reason with 'because' pulls the
// rope your way."). Plain rules, checked in tug.test.js.
// You pick a side of a real Part 3 statement; each round you give one argument, the bot gives one from the
// bank's other side. The flag moves by (your pull − the bot's pull). Reach your end (100) or be ahead
// after 5 rounds to win.
//   a word or two → slip (0) · short → 10 · full sentence (8+ words) → 20
//   + a reason (because, so, since, as a result…) +15 · + a linking/example phrase +10 · + on topic +5
import { wordCount, wordList } from '../../games/lib/checks.js';

export const ROUNDS = 5;
export const SECONDS = 25;
export const END = 100;
export const FULL = 8;
const REASON = /\b(because|since|so|as a result|that'?s why|therefore|which means|this means)\b/i;
const LINK = /\b(for example|for instance|such as|what is more|moreover|in addition|on the other hand|firstly|secondly|finally|in my opinion|personally|i believe|i think)\b/i;
const STOP = new Set(['should', 'would', 'could', 'their', 'there', 'about', 'which', 'people', 'than', 'they', 'them', 'with', 'from', 'that', 'this', 'more', 'make', 'have', 'been', 'will', 'into', 'some', 'many', 'much', 'very', 'instead', 'rather']);

/** The words that show an argument is about this statement (4+ letters, not everyday words). */
export function topicWords(statement) {
  return [...new Set(wordList(statement).filter((w) => w.length >= 4 && !STOP.has(w)).map((w) => w.replace(/(es|s)$/, '')))];
}

/** How hard an argument pulls: { pull, full, reason, link, onTopic, slip }. */
export function pullOf(text, statement) {
  const n = wordCount(text);
  if (n < 3) return { pull: 0, full: false, reason: false, link: false, onTopic: false, slip: true };
  const full = n >= FULL;
  const reason = REASON.test(text);
  const link = LINK.test(text);
  const said = wordList(text).map((w) => w.replace(/(es|s)$/, ''));
  const onTopic = topicWords(statement).some((w) => said.includes(w));
  const pull = (full ? 20 : 10) + (reason ? 15 : 0) + (link ? 10 : 0) + (onTopic ? 5 : 0);
  return { pull, full, reason, link, onTopic, slip: false };
}

/** The bot's pull this round, from a random number 0–1: 14–26. */
export const botPull = (r) => 14 + Math.round(r * 12);

/** The flag after a round, kept between −END (the bot's end) and END (yours). */
export const moveFlag = (flag, you, bot) => Math.max(-END, Math.min(END, flag + you - bot));

/** 'win' | 'loss' | null (still going). After the last round the side the flag is on wins; dead centre is a draw. */
export function tugResult(flag, round) {
  if (flag >= END) return 'win';
  if (flag <= -END) return 'loss';
  if (round < ROUNDS) return null;
  return flag > 0 ? 'win' : flag < 0 ? 'loss' : 'draw';
}

/** The tip after a round: the strongest thing still missing. */
export function tugTip(p) {
  if (p.slip) return 'A word or two slips on the mud. Give one full argument.';
  if (!p.reason) return 'Add a reason: “because…” is the strongest pull.';
  if (!p.link) return 'Add an example: “For example, …” pulls even harder.';
  if (!p.full) return 'Make it one full sentence of 8 words or more.';
  return 'A strong argument: reason, example, on topic. Keep pulling!';
}
