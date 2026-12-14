// Mock test maths (spec S13, 4.3: "a mock test every 2 weeks moves the You marker"). Plain functions.
// A mock test = 8 answers saved with mode 'mock' (shared/lib/steps.js mockExamSteps: 3 × Part 1.1,
// 3 × Part 1.2, Part 2, Part 3). Past tests are found again by grouping 'mock' answers close in time.
import { answerScore, groupScore, sessionScore } from '../../speaking/lib/results.js';

export const PART_ORDER = ['1.1', '1.2', '2', '3'];
export const MOCK_EVERY_DAYS = 14;
const GAP_MS = 40 * 60 * 1000; // answers more than 40 minutes apart belong to different tests

/** The student's past mock tests, newest first: [{ at, rows, score, parts: { '1.1': n | null, … } }]. */
export function mockSessions(attempts = []) {
  const mocks = attempts.filter((a) => a.mode === 'mock').sort((a, b) => (a.created_at < b.created_at ? -1 : 1));
  const groups = [];
  for (const a of mocks) {
    const last = groups[groups.length - 1];
    if (last && new Date(a.created_at) - new Date(last.rows[last.rows.length - 1].created_at) <= GAP_MS) last.rows.push(a);
    else groups.push({ rows: [a] });
  }
  return groups
    .map((g) => ({ at: g.rows[0].created_at, rows: g.rows, score: sessionScore(g.rows), parts: partScores(g.rows) }))
    .reverse();
}

/** Score of each part (0–75, the average of its marked answers), null if none is marked. */
export function partScores(rows) {
  return Object.fromEntries(PART_ORDER.map((p) => [p, groupScore(rows.filter((r) => String(r.part) === p))]));
}

/** The part with the most room to grow, and roughly how many points fixing it adds to the total. */
export function biggestWin(parts) {
  const scored = PART_ORDER.filter((p) => parts[p] != null);
  if (scored.length < 2) return null;
  const weakest = scored.reduce((a, b) => (parts[b] < parts[a] ? b : a));
  const others = scored.filter((p) => p !== weakest);
  const avgOthers = others.reduce((s, p) => s + parts[p], 0) / others.length;
  const gain = Math.round((avgOthers - parts[weakest]) / scored.length);
  return gain > 0 ? { part: weakest, points: gain } : null;
}

/** Days until the next suggested mock (0 = due now), or null if the student never took one. */
export function nextMockIn(lastAt, now = new Date()) {
  if (!lastAt) return null;
  const days = Math.floor((now - new Date(lastAt)) / 864e5);
  return Math.max(0, MOCK_EVERY_DAYS - days);
}

/** The live report of a test in progress: answers = [{ part, scores }] (scores null while the AI works). */
export function liveReport(answers) {
  const rows = answers.filter((a) => answerScore(a.scores) != null);
  return { score: sessionScore(rows), parts: partScores(rows), marked: rows.length, total: answers.length };
}
