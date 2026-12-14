// CEFR levels on the 0–75 Speaking scale (spec 4.3) and their colours (spec 1.1).
// The level bands are the same as the official table already used by the site (speaking/lib/scale.js).

export const LEVEL_IDS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

// Colour of each level (staircase, chips). The same in light and dark mode.
export const LEVEL_COLOURS = { A1: '#F2544A', A2: '#FF8A2E', B1: '#FFC928', B2: '#18B888', C1: '#3B8CF0', C2: '#7B6BE6' };

// The exam scores A2 (below 38) up to C1. `min` = lowest score of the level; `pass` = step pass score.
export const SCORE_LEVELS = [
  { id: 'A2', min: 0, max: 37, pass: 30 },
  { id: 'B1', min: 38, max: 50, pass: 38 },
  { id: 'B2', min: 51, max: 64, pass: 51 },
  { id: 'C1', min: 65, max: 75, pass: 65 },
];

const clamp = (n) => Math.max(0, Math.min(75, Math.round(Number(n) || 0)));

/** Level for a 0–75 score: 'A2' | 'B1' | 'B2' | 'C1'. */
export function levelForScore(score) {
  const s = clamp(score);
  return SCORE_LEVELS.find((l) => s >= l.min && s <= l.max).id;
}

/** The level after this one ('B1' → 'B2'), or null at the top. */
export function nextLevel(level) {
  const i = LEVEL_IDS.indexOf(level);
  return i >= 0 && i < LEVEL_IDS.length - 1 ? LEVEL_IDS[i + 1] : null;
}

/** Score needed to pass a step at this level (B1 → 38). */
export function passScore(level) {
  return SCORE_LEVELS.find((l) => l.id === level)?.pass ?? 38;
}

/** Lowest score of a level (B2 → 51), or null for levels the exam does not give. */
export function levelMin(level) {
  return SCORE_LEVELS.find((l) => l.id === level)?.min ?? null;
}

/**
 * How far a score is towards a goal level: { goal, points, pct }.
 * 44 towards B2 (51) → 7 points to go, 86% of the way.
 */
export function towardsGoal(score, goal) {
  const s = clamp(score);
  const target = levelMin(goal);
  if (target == null || target === 0) return { goal, points: 0, pct: 100 };
  return { goal, points: Math.max(0, target - s), pct: Math.min(100, Math.round((s / target) * 100)) };
}

/** Whole weeks from today to a date (ISO), or null without a date. Never below 0. */
export function weeksUntil(isoDate, now = new Date()) {
  if (!isoDate) return null;
  const ms = new Date(isoDate).getTime() - now.getTime();
  if (Number.isNaN(ms)) return null;
  return Math.max(0, Math.round(ms / (7 * 24 * 3600 * 1000)));
}
