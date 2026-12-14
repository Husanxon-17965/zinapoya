// The level check (spec S01–S03): 4 quick choices + 2 short spoken answers → a level, a goal and a plan.
// With an account and the AI on, the 2 answers are marked by the real AI (lib/answer.js, 0–75 official table).
// Otherwise a quick estimate comes from the words themselves (browser speech or typing): length, variety,
// linking words and grammar. Plain functions, checked in levelCheck.test.js.
import { LEVEL_IDS, levelForScore, nextLevel, weeksUntil } from './levels.js';

export const CHECK = { seconds: 30, steps: 5, stairSteps: 24, quickMax: 64 };
export const TARGETS = ['B1', 'B2', 'C1'];
export const MINUTES = [5, 10, 20];
export const FEELINGS = [
  { id: 'nervous', face: '😟', label: 'Nervous' },
  { id: 'unsure', face: '😐', label: 'Not sure' },
  { id: 'okay', face: '🙂', label: 'Okay' },
  { id: 'confident', face: '😄', label: 'Confident' },
];

const clean = (s) =>
  String(s || '')
    .toLowerCase()
    .replace(/[’]/g, "'")
    .replace(/[^a-z' ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

// Signs of B1+ speaking: linking words and longer grammar (each counts once).
const MARKERS = [
  /\bbecause\b/, /\b(although|though|even though)\b/, /\b(however|on the other hand)\b/, /\b(for example|for instance)\b/,
  /\b(which|who|where|that) [a-z]+/, /\bif [a-z]+/, /\b(would|could|might)\b/, /\b(have|has|had) (been|[a-z]+ed)\b/,
  /\b(was|were) [a-z]+ing\b/, /\b(first(ly)?|secondly|finally|in my opinion|i think that)\b/, /\b(used to|be able to)\b/,
  /\b[a-z]+er than\b|\bmore [a-z]+ than\b/,
];

/**
 * Quick estimate of one answer (0–64, not the real AI): words (up to 30 points for 60 words), variety (up to 6),
 * linking words and grammar (3 each, up to 15), long words (up to 9), +4 for any real answer (5+ words).
 */
export function quickAnswerScore(text) {
  const words = clean(text).split(' ').filter(Boolean);
  if (words.length === 0) return 0;
  const unique = new Set(words);
  const ratio = unique.size / words.length;
  const t = ` ${clean(text)} `;
  const markers = MARKERS.filter((re) => re.test(t)).length;
  const long = [...unique].filter((w) => w.length >= 7).length;
  const score =
    Math.min(words.length, 60) * 0.5 +
    (words.length >= 8 ? (ratio > 0.6 ? 6 : ratio > 0.45 ? 3 : 0) : 0) +
    Math.min(markers, 5) * 3 +
    Math.min(long, 6) * 1.5 +
    (words.length >= 5 ? 4 : 0);
  return Math.min(CHECK.quickMax, Math.round(score));
}

/** The estimate from the two answers: AI scores (0–75) when there are any, else the quick estimate of the texts. */
export function estimate({ aiScores = [], texts = [] }) {
  const ai = aiScores.filter((n) => typeof n === 'number');
  if (ai.length) {
    const score = Math.round(ai.reduce((s, n) => s + n, 0) / ai.length);
    return { score, level: levelForScore(score), by: 'ai' };
  }
  const list = texts.length ? texts : [''];
  const score = Math.round(list.reduce((s, x) => s + quickAnswerScore(x), 0) / list.length);
  return { score, level: levelForScore(score), by: 'quick' };
}

/** The goal: the chosen target if it is above the level, else the next level up. */
export function goalFor(level, target) {
  return LEVEL_IDS.indexOf(target) > LEVEL_IDS.indexOf(level) ? target : nextLevel(level) || level;
}

/**
 * The plan for the stair (spec S03: 24 steps, about 7 a week at 10 minutes a day).
 * Returns { steps, perWeek, weeks, examWeeks, fits } — fits: true / false, or null without an exam date.
 */
export function planFor(minutesPerDay, examDate, now = new Date()) {
  const perWeek = Math.max(1, Math.round((minutesPerDay * 7) / 10));
  const weeks = Math.ceil(CHECK.stairSteps / perWeek);
  const examWeeks = weeksUntil(examDate, now);
  return { steps: CHECK.stairSteps, perWeek, weeks, examWeeks, fits: examWeeks == null ? null : weeks <= examWeeks };
}

/** An exam date n months from today (ISO yyyy-mm-dd), for the quick date chips. */
export function monthsFromNow(n, now = new Date()) {
  const d = new Date(now);
  d.setMonth(d.getMonth() + n);
  return d.toISOString().slice(0, 10);
}

/**
 * Save the result into the stair state. The first check, or a new stair (other level or goal), starts from
 * step 1; checking again on the same stair keeps its progress.
 */
export function applyCheck(state, result, now = new Date()) {
  const { level, score, goal, examDate, minutesPerDay, feeling, name, by } = result;
  const same = !!state.user.checkedAt && state.user.level === level && state.user.goal === goal;
  return {
    ...state,
    user: { ...state.user, level, score, goal, examDate: examDate || undefined, minutesPerDay, feeling, name: name || state.user.name, checkedAt: now.toISOString(), checkBy: by },
    progress: same ? state.progress : {},
  };
}
