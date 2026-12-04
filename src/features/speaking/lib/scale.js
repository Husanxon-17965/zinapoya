// CEFR Multilevel Speaking: the official "Rating Scale" (baholash_mezoni.jpg).
// Examiners give a criteria score from 0 to 21 in half points; this table turns it into the
// 0–75 score on the certificate. It is NOT a straight line (e.g. 10 → 40, 11 → 43), so always
// use the table, never a formula.
const TABLE = {
  21: 75, 20.5: 73, 20: 71, 19.5: 69, 19: 67, 18.5: 65, 18: 64, 17.5: 63, 17: 61, 16.5: 59, 16: 57,
  15.5: 56, 15: 54, 14.5: 52, 14: 51, 13.5: 50, 13: 49, 12.5: 47, 12: 46, 11.5: 45, 11: 43, 10.5: 42,
  10: 40, 9.5: 39, 9: 38, 8.5: 37, 8: 35, 7.5: 33, 7: 32, 6.5: 30, 6: 29, 5.5: 27, 5: 26, 4.5: 24,
  4: 23, 3.5: 21, 3: 19, 2.5: 17, 2: 15, 1.5: 13, 1: 11, 0.5: 10, 0: 0,
};

export const RAW_MAX = 21;
export const SCORE_MAX = 75;

/** Criteria score (0–21, rounded to the nearest half) → certificate score (0–75). */
export function toScore75(raw) {
  const n = Number(raw);
  if (!Number.isFinite(n)) return null;
  const half = Math.round(Math.min(RAW_MAX, Math.max(0, n)) * 2) / 2;
  return TABLE[half];
}

// CEFR level bands on the 0–75 scale (C1 starts at 65, as in the design's progress chart).
export const LEVELS = [
  { id: 'below', label: 'Below B1', from: 0, to: 37 },
  { id: 'B1', label: 'B1', from: 38, to: 50 },
  { id: 'B2', label: 'B2', from: 51, to: 64 },
  { id: 'C1', label: 'C1', from: 65, to: 75 },
];

/** Level for a 0–75 score: 'below' | 'B1' | 'B2' | 'C1'. */
export function levelFor(score) {
  const s = Math.max(0, Math.min(SCORE_MAX, Number(score) || 0));
  return (LEVELS.find((l) => s >= l.from && s <= l.to) || LEVELS[0]).id;
}

/** Points still needed to reach the next level (null at C1). */
export function pointsToNext(score) {
  const s = Number(score) || 0;
  const next = LEVELS.find((l) => l.from > s);
  return next ? { level: next.id, points: next.from - s } : null;
}
