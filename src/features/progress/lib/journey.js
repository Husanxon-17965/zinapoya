// "Your speaking journey" (screens 09 Progress overview and 17 Recordings & then vs now).
// Everything here is worked out from the student's saved answers; nothing is made up.
// Scores are on the official 0–75 scale (answerScore in speaking/lib/results.js).
import { countWords } from '../../speaking/lib/metrics.js';
import { answerScore, sessionScore } from '../../speaking/lib/results.js';
import { LEVELS, levelFor } from '../../speaking/lib/scale.js';
import { ALL_QUESTIONS, TOPICS } from '../../speaking/data/topics.js';

const DAY = 864e5;
const FILLER_RE = /\b(um+|umm+|uh+|uhm+|er+|erm+|eh+|ah+|hmm+|like|you know|i mean)\b/gi;
const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const round1 = (x) => (x === null ? null : Math.round(x * 10) / 10);

/** Local calendar day key, e.g. "2026-12-04". */
export function dayKey(d) {
  const x = new Date(d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
}
export const monthKey = (d) => dayKey(d).slice(0, 7);

/** Ranges of the Week / Month / 3 months switch, in days. */
export const RANGES = { week: 7, month: 30, '3m': 91 };
export const since = (range, now = new Date()) => new Date(now.getTime() - (RANGES[range] || 91) * DAY);

/* ---------------- Mock tests ---------------- */

/** Full mock tests: 'mock' answers grouped into sittings (a gap of more than 45 minutes starts a new one). */
export function mockSessions(attempts) {
  const mocks = attempts.filter((a) => a.mode === 'mock').sort((x, y) => (x.created_at < y.created_at ? -1 : 1));
  const out = [];
  for (const a of mocks) {
    const last = out[out.length - 1];
    if (last && new Date(a.created_at) - new Date(last.rows[last.rows.length - 1].created_at) <= 45 * 60e3) last.rows.push(a);
    else out.push({ date: a.created_at, rows: [a] });
  }
  return out.map((s) => ({ ...s, score: sessionScore(s.rows) }));
}

/* ---------------- Words, streaks, days ---------------- */

const wordsOf = (text = '') => (text.toLowerCase().match(/[a-z']+/g) || []).map((w) => w.replace(/^'+|'+$/g, '')).filter((w) => w.length > 1);

/** Different words used in all answers, and how many of them first appeared after `from`. */
export function wordStats(attempts, from) {
  const seen = new Set();
  let fresh = 0;
  for (const a of [...attempts].sort((x, y) => (x.created_at < y.created_at ? -1 : 1))) {
    for (const w of wordsOf(a.transcript)) {
      if (seen.has(w)) continue;
      seen.add(w);
      if (from && new Date(a.created_at) >= from) fresh++;
    }
  }
  return { total: seen.size, fresh };
}

/** Longest run of days in a row with an answer. */
export function bestStreak(attempts) {
  const days = [...new Set(attempts.map((a) => dayKey(a.created_at)))].sort();
  let best = 0;
  let run = 0;
  let prev = null;
  for (const d of days) {
    const t = new Date(`${d}T12:00:00`).getTime();
    run = prev !== null && Math.round((t - prev) / DAY) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = t;
  }
  return best;
}

/** Answers per day → level 0–4 (0 = none, then 1–2, 3–5, 6–9, 10+). */
export const dayLevel = (n) => (n <= 0 ? 0 : n <= 2 ? 1 : n <= 5 ? 2 : n <= 9 ? 3 : 4);

/** Practice days heatmap: `weeks` columns of 7 days (Monday on top), the last one holds today. */
export function practiceGrid(attempts, weeks = 18, now = new Date()) {
  const counts = {};
  for (const a of attempts) counts[dayKey(a.created_at)] = (counts[dayKey(a.created_at)] || 0) + 1;
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
  const start = new Date(monday);
  start.setDate(monday.getDate() - (weeks - 1) * 7);
  const cols = [];
  for (let w = 0; w < weeks; w++) {
    const col = [];
    for (let d = 0; d < 7; d++) {
      const day = new Date(start);
      day.setDate(start.getDate() + w * 7 + d);
      const k = dayKey(day);
      const n = counts[k] || 0;
      col.push({ key: k, date: day, n, level: dayLevel(n), future: day > today });
    }
    cols.push(col);
  }
  return cols;
}

/* ---------------- Scores over time ---------------- */

/** Average score of the marked answers of each practice day since `from`: [{ day, value, n }]. */
export function dailyScores(attempts, from) {
  const by = {};
  for (const a of attempts) {
    if (from && new Date(a.created_at) < from) continue;
    const s = answerScore(a.scores);
    if (s === null) continue;
    (by[dayKey(a.created_at)] ||= []).push(s);
  }
  return Object.keys(by)
    .sort()
    .map((day) => ({ day, value: Math.round(mean(by[day])), n: by[day].length }));
}

/** The student's current score: average of the last 10 marked answers. */
export function currentScore(attempts) {
  const s = [...attempts]
    .sort((x, y) => (x.created_at < y.created_at ? 1 : -1))
    .map((a) => answerScore(a.scores))
    .filter((v) => v !== null)
    .slice(0, 10);
  return s.length ? Math.round(mean(s)) : null;
}

/** Points gained per 30 days (straight-line fit through the daily scores). null with fewer than 3 days. */
export function monthlyTrend(points) {
  if (points.length < 3) return null;
  const xs = points.map((p) => new Date(`${p.day}T12:00:00`).getTime() / DAY);
  const ys = points.map((p) => p.value);
  const mx = mean(xs);
  const my = mean(ys);
  const den = xs.reduce((s, x) => s + (x - mx) ** 2, 0);
  if (!den) return null;
  const slope = xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0) / den;
  return round1(slope * 30);
}

/**
 * "Your goal": the next level up. { target: 'B1' | 'B2' | 'C1', from, need, months }
 * or { done: true } at C1. months = null when the score is not going up.
 */
export function nextGoal(score, trend) {
  if (score === null) return null;
  const next = LEVELS.find((l) => l.from > score);
  if (!next) return { done: true, score };
  const need = next.from - score;
  const months = trend && trend > 0 ? Math.max(1, Math.ceil(need / trend)) : null;
  return { target: next.id, from: next.from, score, need, months };
}

/* ---------------- Topics ---------------- */

const TOPIC_OF = new Map(ALL_QUESTIONS.map((q) => [`${q.part}:${q.id}`, q.topic]));
export const baseQuestionId = (id) => String(id || '').replace(/-q[456]$/, '');
export const topicOfAttempt = (a) => TOPIC_OF.get(`${a.part}:${baseQuestionId(a.question_id)}`) || null;

/** Three topics to work on: the lowest averages (2+ marked answers), else the least practised. */
export function weakTopics(attempts, n = 3) {
  const by = {};
  for (const a of attempts) {
    const topic = topicOfAttempt(a);
    if (!topic) continue;
    const b = (by[topic] ||= { scores: [], count: 0 });
    b.count++;
    const s = answerScore(a.scores);
    if (s !== null) b.scores.push(s);
  }
  const scored = TOPICS.filter((t) => (by[t.id]?.scores.length || 0) >= 2)
    .map((t) => ({ ...t, avg: Math.round(mean(by[t.id].scores)), count: by[t.id].count }))
    .sort((a, b) => a.avg - b.avg);
  if (scored.length >= n) return scored.slice(0, n);
  const rest = TOPICS.filter((t) => !scored.some((s) => s.id === t.id))
    .map((t) => ({ ...t, avg: null, count: by[t.id]?.count || 0 }))
    .sort((a, b) => a.count - b.count);
  return [...scored, ...rest].slice(0, n);
}

/* ---------------- Then vs now ---------------- */

/** Numbers of one answer used by "then vs now". */
export function answerNumbers(a) {
  const text = a.transcript || '';
  const words = countWords(text);
  const minutes = Math.max(a.duration_sec || 0, 1) / 60;
  return {
    score: answerScore(a.scores),
    wpm: words ? Math.round(words / minutes) : null,
    different: words ? new Set(wordsOf(text)).size : null,
    fillers: words ? (text.match(FILLER_RE) || []).length : null,
    words: words || null,
    mistakes: a.feedback ? (a.feedback.corrections || []).length : null,
  };
}

/** Averages of a group of answers (each number averages only the answers that have it). */
export function groupNumbers(list) {
  const nums = list.map(answerNumbers);
  const avg = (k) => {
    const v = nums.map((x) => x[k]).filter((x) => x !== null);
    return v.length ? Math.round(mean(v)) : null;
  };
  return { score: avg('score'), wpm: avg('wpm'), different: avg('different'), fillers: avg('fillers'), words: avg('words'), mistakes: avg('mistakes') };
}

/** Months with answers, newest first: [{ key, count, seconds, avg, level, index }] (index 1 = the first month). */
export function months(attempts) {
  const by = {};
  for (const a of attempts) (by[monthKey(a.created_at)] ||= []).push(a);
  const keys = Object.keys(by).sort();
  return keys
    .map((key, i) => {
      const list = by[key];
      const avg = groupNumbers(list).score;
      return { key, index: i + 1, list, count: list.length, seconds: list.reduce((s, a) => s + (a.duration_sec || 0), 0), avg, level: avg === null ? null : levelFor(avg) };
    })
    .reverse();
}

/**
 * The same question answered in the "then" month and again later: the latest pair, preferring
 * pairs where both answers have a score and a recording. Returns { then, now } or null.
 */
export function samePair(attempts, thenKey, nowKey) {
  const sorted = [...attempts].sort((x, y) => (x.created_at < y.created_at ? -1 : 1));
  const firstThen = {};
  for (const a of sorted) if (monthKey(a.created_at) === thenKey) firstThen[a.question_id] ??= a;
  const pairs = [];
  for (const a of [...sorted].reverse()) {
    const t = firstThen[a.question_id];
    if (!t || a.created_at <= t.created_at || monthKey(a.created_at) === thenKey) continue;
    if (nowKey && monthKey(a.created_at) !== nowKey) continue;
    const rank = (answerScore(t.scores) !== null && answerScore(a.scores) !== null ? 2 : 0) + (t.recording_path && a.recording_path ? 1 : 0);
    pairs.push({ then: t, now: a, rank });
  }
  pairs.sort((x, y) => y.rank - x.rank);
  return pairs[0] ? { then: pairs[0].then, now: pairs[0].now } : null;
}

/** Metric rows for the 6 then/now cards: lower is better for fillers and mistakes. */
export const METRICS = [
  ['score', 'Score', false],
  ['wpm', 'Words per minute', false],
  ['different', 'Different words used', false],
  ['fillers', 'Fillers (umm, like)', true],
  ['words', 'Words per answer', false],
  ['mistakes', 'Grammar mistakes', true],
];

/** "In short" facts: { faster: % or null, moreWords, fewerFillers, score } — only the ones that got better. */
export function inShort(then, now) {
  const out = {};
  if (then.wpm && now.wpm && now.wpm > then.wpm) out.faster = Math.round(((now.wpm - then.wpm) / then.wpm) * 100);
  if (then.different !== null && now.different !== null && now.different > then.different) out.moreWords = now.different - then.different;
  if (then.fillers !== null && now.fillers !== null && now.fillers < then.fillers) out.fewerFillers = then.fillers - now.fillers;
  if (then.score !== null && now.score !== null && now.score > then.score) out.score = now.score - then.score;
  return out;
}

/* ---------------- Badges ---------------- */

export function badges({ attempts, streak, best, mocks, score }) {
  const noUmm = attempts.some((a) => countWords(a.transcript || '') >= 30 && !(a.transcript || '').match(FILLER_RE));
  return [
    { id: 'streak7', shape: 'pentagon', tone: 'warm', mark: '7', name: '7-day streak', got: Math.max(streak, best) >= 7 },
    { id: 'b2', shape: 'triangle', tone: 'rose', mark: 'B2', name: 'Reached B2', got: score !== null && score >= 51 },
    { id: 'mocks10', shape: 'hexagon', tone: 'peach', mark: '10', name: '10 mock tests', got: mocks >= 10 },
    { id: 'noumm', shape: 'pentagon', tone: 'green', mark: '0', name: 'No “umm” answer', got: noUmm },
    { id: 'c1', shape: 'triangle', tone: 'warm', mark: 'C1', name: 'C1 speaker', got: score !== null && score >= 65 },
    { id: 'streak30', shape: 'hexagon', tone: 'rose', mark: '30', name: '30-day streak', got: Math.max(streak, best) >= 30 },
  ];
}
