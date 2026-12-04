import { test } from 'node:test';
import assert from 'node:assert/strict';
import { answerScore, averageCriteria, groupScore, markTranscript, sessionScore, weakestCriterion } from './results.js';

const s = (f, v, g, t) => ({ fluency: f, vocabulary: v, grammar: g, task: t });

test('answer score uses the official table', () => {
  assert.equal(answerScore(s(10, 10, 10, 10)), 75); // raw 21
  assert.equal(answerScore(s(0, 0, 0, 0)), 0);
  assert.equal(answerScore(s(5, 5, 5, 5)), 42); // 20/40 × 21 = raw 10.5 → 42
});

test('missing marks give no score', () => {
  assert.equal(answerScore(null), null);
  assert.equal(answerScore({ fluency: 5 }), null);
});

test('part and session scores', () => {
  const rows = [
    { part: '1.1', scores: s(10, 10, 10, 10) },
    { part: '1.1', scores: s(0, 0, 0, 0) },
    { part: '3', scores: s(10, 10, 10, 10) },
    { part: '3', scores: null },
  ];
  assert.equal(groupScore(rows.slice(0, 2)), 38); // (75 + 0) / 2 = 37.5 → 38
  assert.equal(sessionScore(rows), 57); // parts 38 and 75
  assert.deepEqual(averageCriteria(rows.slice(0, 2)), s(5, 5, 5, 5));
  assert.equal(weakestCriterion(s(7, 8, 6.5, 9)), 'grammar');
});

test('marked transcript', () => {
  const parts = markTranscript('Umm, we goes to the bazaar and spend time with family.', {
    corrections: [{ original: 'we goes', better: 'we go' }],
    praise: [{ quote: '“spend time”' }],
  });
  assert.deepEqual(parts, [{ filler: 'Umm' }, ', ', { wrong: 'we goes', right: 'we go' }, ' to the bazaar and ', { good: 'spend time' }, ' with family.']);
  assert.deepEqual(markTranscript('', null), []);
});
