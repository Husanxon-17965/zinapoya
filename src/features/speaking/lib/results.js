// Turning the AI feedback of saved answers into the results screens (08 full mock, 16 one part).
// The AI marks 4 criteria from 0 to 10. Together (0–40) they become the examiner's 0–21 criteria
// score, and the official table (scale.js) turns that into the 0–75 certificate score.
import { toScore75 } from './scale.js';

export const CRITERIA = [
  ['fluency', 'Fluency'],
  ['vocabulary', 'Vocabulary'],
  ['grammar', 'Grammar'],
  ['task', 'Answered the task'],
];

/** 0–75 score of one answer, or null when it has no AI marks yet. */
export function answerScore(scores) {
  if (!scores) return null;
  const vals = CRITERIA.map(([k]) => Number(scores[k]));
  if (vals.some((v) => !Number.isFinite(v))) return null;
  const sum = vals.reduce((a, b) => a + Math.max(0, Math.min(10, b)), 0);
  return toScore75((sum / 40) * 21);
}

const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

/** Average of the criteria over several answers (one decimal), e.g. { fluency: 7.5, … }. */
export function averageCriteria(rows) {
  const scored = rows.filter((r) => answerScore(r.scores) != null);
  if (!scored.length) return null;
  const out = {};
  for (const [k] of CRITERIA) out[k] = Math.round(mean(scored.map((r) => Number(r.scores[k]))) * 10) / 10;
  return out;
}

/** Score of a group of answers (one part): the rounded average of its answer scores. */
export function groupScore(rows) {
  const s = rows.map((r) => answerScore(r.scores)).filter((v) => v != null);
  return s.length ? Math.round(mean(s)) : null;
}

/** Score of a whole session: the average of its parts (each part counts the same). */
export function sessionScore(rows) {
  const parts = [...new Set(rows.map((r) => String(r.part)))];
  const s = parts.map((p) => groupScore(rows.filter((r) => String(r.part) === p))).filter((v) => v != null);
  return s.length ? Math.round(mean(s)) : null;
}

const FILLER_RE = /\b(um+|uh+|uhm+|erm+|er|eh+|ah+|hmm+)\b/gi;

/**
 * The transcript with marks for MarkedText: AI "praise" quotes → good, AI corrections → wrong/right,
 * sounds like "umm" → filler. Pieces that cannot be found in the text are left out; overlaps are skipped.
 */
export function markTranscript(text, feedback) {
  if (!text) return [];
  const lower = text.toLowerCase();
  const spans = [];
  const add = (start, end, piece) => {
    if (start < 0 || end <= start) return;
    if (spans.some((s) => start < s.end && end > s.start)) return;
    spans.push({ start, end, piece });
  };
  for (const c of feedback?.corrections || []) {
    const o = (c.original || '').trim();
    if (!o || !c.better || o.toLowerCase() === c.better.trim().toLowerCase()) continue;
    const i = lower.indexOf(o.toLowerCase());
    if (i >= 0) add(i, i + o.length, { wrong: text.slice(i, i + o.length), right: c.better.trim() });
  }
  for (const p of feedback?.praise || []) {
    const q = (p.quote || '').trim().replace(/^["“]|["”]$/g, '');
    if (q.length < 3) continue;
    const i = lower.indexOf(q.toLowerCase());
    if (i >= 0) add(i, i + q.length, { good: text.slice(i, i + q.length) });
  }
  for (const m of text.matchAll(FILLER_RE)) add(m.index, m.index + m[0].length, { filler: m[0] });
  spans.sort((a, b) => a.start - b.start);
  const parts = [];
  let at = 0;
  for (const s of spans) {
    if (s.start > at) parts.push(text.slice(at, s.start));
    parts.push(s.piece);
    at = s.end;
  }
  if (at < text.length) parts.push(text.slice(at));
  return parts;
}

/** The weakest criterion key of a criteria object (for "work on"). */
export function weakestCriterion(crit) {
  if (!crit) return null;
  return CRITERIA.map(([k]) => k).reduce((a, b) => (crit[b] < crit[a] ? b : a));
}
