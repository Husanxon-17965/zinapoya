// Small checks used by the new speaking games (and their tests).
const clean = (s) =>
  String(s || '')
    .toLowerCase()
    .replace(/[’]/g, "'")
    .replace(/[^a-z0-9' ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
export const wordList = (s) => (clean(s) ? clean(s).split(' ') : []);
export const wordCount = (s) => wordList(s).length;

/**
 * Fix the sentence: did the student say the corrected sentence?
 * The words that the fix changed must all be there, and most of the rest too.
 * (Just repeating the wrong sentence is never enough.)
 */
export function fixedRight(guesses, wrong, right) {
  const want = wordList(right);
  const tally = (list) => list.reduce((m, w) => m.set(w, (m.get(w) || 0) + 1), new Map());
  const inRight = tally(want);
  const inWrong = tally(wordList(wrong));
  const changed = want.filter((w) => !inWrong.has(w));
  // Words the mistake added (or doubled, like the 2nd "will" in "If I will have…") must be gone.
  const extra = [...inWrong].filter(([w, n]) => n > (inRight.get(w) || 0)).map(([w]) => w);
  return guesses.some((g) => {
    const got = tally(wordList(g));
    if (!changed.every((w) => got.has(w))) return false;
    if (extra.some((w) => (got.get(w) || 0) > (inRight.get(w) || 0))) return false;
    const hit = want.filter((w) => got.has(w)).length;
    return hit / want.length >= 0.75;
  });
}

// Words and patterns that show the student is comparing two things.
const COMPARE = /\b(whereas|while|but|however|on the other hand|in contrast|unlike|compared (to|with)|both|neither|the other|instead|different|difference|same|similar|[a-z]{2,}er than|more [a-z]+ than|less [a-z]+ than|(first|second|left|right) (picture|photo|one))\b/;

/** Picture detective: is this phrase a real difference (a full comparison, not one word)? */
export function isDifference(text) {
  const t = clean(text);
  return wordCount(t) >= 5 && COMPARE.test(t);
}

/** Same day → same order, so "game of the day" is the same for everyone today. */
export function dayShuffle(list, date = new Date()) {
  let seed = Number(date.toISOString().slice(0, 10).replace(/-/g, ''));
  const rand = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
