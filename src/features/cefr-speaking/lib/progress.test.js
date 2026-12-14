import { test } from 'node:test';
import assert from 'node:assert/strict';
import { insights, levelNow, thenAndNow, topicScores, weeklyScores } from './progress.js';

const now = new Date('2026-12-14T12:00:00');
const S = (n) => ({ fluency: n, vocabulary: n, grammar: n, task: n }); // all n/10
const a = (daysAgo, n, extra = {}) => ({ created_at: new Date(now - daysAgo * 864e5).toISOString(), scores: S(n), part: '1.1', question_id: 'p11-01', ...extra });

test('level now: the last 14 days, else the last 10 answers', () => {
  assert.equal(levelNow([], now), null);
  const r = levelNow([a(1, 8), a(3, 6), a(40, 2)], now);
  assert.equal(r.n, 2);
  assert.equal(r.recent, true);
  assert.equal(levelNow([a(40, 6)], now).recent, false);
  assert.equal(levelNow([{ created_at: now.toISOString(), scores: null }], now), null);
});

test('weekly scores: one point per week with marked answers, oldest first', () => {
  const w = weeklyScores([a(1, 8), a(2, 8), a(9, 5), a(200, 9)], 12, now);
  assert.equal(w.length, 2);
  assert.ok(w[0].week < w[1].week);
  assert.ok(w[1].value > w[0].value);
  assert.equal(w[1].n, 2);
});

test('topic scores use each question’s best answer; Part 1.2 answers count for their picture set', () => {
  const t = topicScores([a(1, 4), a(2, 8), a(1, 3, { part: '1.2', question_id: 'p12-01-q5' })]);
  assert.equal(t.length, 2);
  assert.ok(t[0].avg <= t[1].avg);
});

test('insights: going well, work on this, next best step', () => {
  const list = insights([a(1, 8, { word_count: 20 }), a(2, 8, { word_count: 25 }), a(3, 7, { word_count: 22 }), a(30, 5, { word_count: 30 })], now);
  assert.deepEqual(
    list.map((i) => i.kind),
    ['good', 'work', 'next'],
  );
  assert.match(list[0].title, /score is up/);
  assert.match(list[1].title, /short/);
  assert.equal(insights([a(1, 5)], now).length, 0);
});

test('then and now: the biggest gain on the same question', () => {
  const r = thenAndNow([a(30, 4), a(1, 8), a(2, 5, { question_id: 'p11-02' })]);
  assert.ok(r.gain > 0);
  assert.equal(r.first.created_at < r.last.created_at, true);
  assert.equal(thenAndNow([a(30, 8), a(1, 4)]), null); // no gain → nothing to show
});
