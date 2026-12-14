// My results (spec S16): the student's level now, the score by week, three plain insights, and
// "then and now" for a question answered twice. From the real saved answers (useApp().attempts).
// Plain functions, checked in progress.test.js.
import { CRITERIA, answerScore, averageCriteria, weakestCriterion } from '../../speaking/lib/results.js';
import { ALL_QUESTIONS, topicById } from '../../speaking/data/topics.js';

const DAY = 864e5;
const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const scored = (attempts) => attempts.filter((a) => answerScore(a.scores) != null);
const baseId = (id = '') => id.replace(/-q[456]$/, '');
const TOPIC_OF = new Map(ALL_QUESTIONS.map((q) => [q.id, q.topic]));
const CRIT_NAME = Object.fromEntries(CRITERIA);

/** Level now: the average of the marked answers of the last 14 days (or of the last 10 if none). */
export function levelNow(attempts, now = new Date()) {
  const marked = scored(attempts).sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
  const recent = marked.filter((a) => now - new Date(a.created_at) <= 14 * DAY);
  const use = recent.length ? recent : marked.slice(0, 10);
  if (!use.length) return null;
  return { score: Math.round(mean(use.map((a) => answerScore(a.scores)))), n: use.length, recent: recent.length > 0 };
}

/** Monday 00:00 (local) of a date's week, as YYYY-MM-DD. */
function weekOf(d) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
}

/** Average score of each week with marked answers, oldest first, at most `weeks` back: [{ week, value, n }]. */
export function weeklyScores(attempts, weeks = 12, now = new Date()) {
  const from = now.getTime() - weeks * 7 * DAY;
  const by = new Map();
  for (const a of scored(attempts)) {
    if (new Date(a.created_at).getTime() < from) continue;
    const w = weekOf(a.created_at);
    by.set(w, [...(by.get(w) || []), answerScore(a.scores)]);
  }
  return [...by.keys()].sort().map((week) => ({ week, value: Math.round(mean(by.get(week))), n: by.get(week).length }));
}

/** Average best score per topic (only topics with marked answers), lowest first: [{ topic, label, avg }]. */
export function topicScores(attempts) {
  const best = new Map();
  for (const a of scored(attempts)) {
    const id = baseId(a.question_id);
    best.set(id, Math.max(best.get(id) ?? 0, answerScore(a.scores)));
  }
  const byTopic = new Map();
  for (const [id, s] of best) {
    const topic = TOPIC_OF.get(id);
    if (topic) byTopic.set(topic, [...(byTopic.get(topic) || []), s]);
  }
  return [...byTopic.entries()].map(([topic, xs]) => ({ topic, label: topicById(topic)?.label || topic, avg: Math.round(mean(xs)) })).sort((a, b) => a.avg - b.avg);
}

/**
 * Three insights (spec S16): going well · work on this · next best step. Each { kind, title, line, vars }.
 * Titles and lines are plain English with {placeholders} for t().
 */
export function insights(attempts, now = new Date()) {
  const marked = scored(attempts);
  if (marked.length < 2) return [];
  const out = [];
  const recent = marked.filter((a) => now - new Date(a.created_at) <= 14 * DAY);
  const older = marked.filter((a) => now - new Date(a.created_at) > 14 * DAY);
  const avg = (xs) => Math.round(mean(xs.map((a) => answerScore(a.scores))));
  const crit = averageCriteria(marked.slice(0, 20));

  // Going well: the score went up, or else the strongest criterion.
  if (recent.length && older.length && avg(recent) > avg(older)) {
    out.push({ kind: 'good', title: 'Your score is up {n} points.', line: 'The last 2 weeks average {a}, before that {b}.', vars: { n: avg(recent) - avg(older), a: avg(recent), b: avg(older) } });
  } else if (crit) {
    const best = CRITERIA.map(([k]) => k).reduce((a, b) => (crit[b] > crit[a] ? b : a));
    out.push({ kind: 'good', title: '{c} is your strongest skill.', line: '{v} out of 10 on your last answers.', vars: { c: CRIT_NAME[best], v: crit[best] } });
  }

  // Work on this: short answers, or else the weakest criterion.
  const short = marked.filter((a) => String(a.part) === '1.1' && a.word_count > 0);
  const words = Math.round(mean(short.slice(0, 10).map((a) => a.word_count)) || 0);
  if (short.length >= 3 && words < 40) {
    out.push({ kind: 'work', title: 'Your answers are short.', line: '{n} words on average in Part 1.1. Aim for 50 or more: answer, reason, example.', vars: { n: words } });
  } else if (crit) {
    const weak = weakestCriterion(crit);
    out.push({ kind: 'work', title: 'Work on {c}.', line: '{v} out of 10 on your last answers: your lowest mark.', vars: { c: CRIT_NAME[weak].toLowerCase(), v: crit[weak] } });
  }

  // Next best step: the weakest topic.
  const topics = topicScores(attempts);
  if (topics.length) {
    out.push({ kind: 'next', title: '{t} is your weakest topic.', line: 'Your best answers there average {n}. Practise one question on it.', vars: { t: topics[0].label, n: topics[0].avg }, topic: topics[0].topic });
  }
  return out;
}

/** "Then and now": the question answered twice (or more) with the biggest gain. null if none. */
export function thenAndNow(attempts) {
  const by = new Map();
  for (const a of scored(attempts)) {
    const id = baseId(a.question_id);
    by.set(id, [...(by.get(id) || []), a]);
  }
  let best = null;
  for (const list of by.values()) {
    if (list.length < 2) continue;
    const sorted = [...list].sort((a, b) => (a.created_at < b.created_at ? -1 : 1));
    const first = sorted[0];
    const last = sorted[sorted.length - 1];
    const gain = answerScore(last.scores) - answerScore(first.scores);
    if (!best || gain > best.gain) best = { first, last, gain };
  }
  return best && best.gain > 0 ? best : null;
}
