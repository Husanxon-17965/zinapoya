import { test } from 'node:test';
import assert from 'node:assert/strict';
import { biggestWin, liveReport, mockSessions, nextMockIn, partScores } from './mock.js';
import { mockExamSteps } from '../../../shared/lib/steps.js';

const S = (f, v, g, t) => ({ fluency: f, vocabulary: v, grammar: g, task: t });
const row = (part, at, scores, mode = 'mock') => ({ part, created_at: at, scores, mode });

test('a mock test is 8 answers: 3 × 1.1, 3 × 1.2, Part 2, Part 3 (the real exam)', () => {
  assert.deepEqual(
    mockExamSteps().map((s) => s.part),
    ['1.1', '1.1', '1.1', '1.2', '1.2', '1.2', '2', '3'],
  );
});

test('past tests are found by grouping mock answers close in time, newest first', () => {
  const attempts = [
    row('1.1', '2026-11-29T10:00:00Z', S(6, 6, 6, 6)),
    row('2', '2026-11-29T10:12:00Z', S(8, 8, 8, 8)),
    row('1.1', '2026-12-13T09:00:00Z', S(7, 7, 7, 7)),
    row('3', '2026-12-13T09:14:00Z', null), // not marked yet
    row('1.1', '2026-12-13T09:05:00Z', S(5, 5, 5, 5), 'practice'), // practice answers are not part of a mock
  ];
  const s = mockSessions(attempts);
  assert.equal(s.length, 2);
  assert.equal(s[0].at, '2026-12-13T09:00:00Z');
  assert.equal(s[0].rows.length, 2);
  assert.equal(s[0].parts['1.1'], 52); // 28/40 → 14.7 → 14.5 → 52 (official table)
  assert.equal(s[0].parts['3'], null);
  assert.equal(s[1].score, Math.round((partScores(s[1].rows)['1.1'] + partScores(s[1].rows)['2']) / 2));
});

test('biggest win: the weakest part, and about how much the total grows', () => {
  assert.deepEqual(biggestWin({ '1.1': 50, '1.2': 38, 2: 46, 3: 46 }), { part: '1.2', points: 2 });
  assert.equal(biggestWin({ '1.1': 50, '1.2': null, 2: null, 3: null }), null);
  assert.equal(biggestWin({ '1.1': 40, '1.2': 40, 2: null, 3: null }), null);
});

test('next mock every 2 weeks', () => {
  const now = new Date('2026-12-14T12:00:00Z');
  assert.equal(nextMockIn(null, now), null);
  assert.equal(nextMockIn('2026-12-05T12:00:00Z', now), 5);
  assert.equal(nextMockIn('2026-11-01T12:00:00Z', now), 0);
});

test('live report while the AI marks', () => {
  const r = liveReport([
    { part: '1.1', scores: S(7, 7, 7, 7) },
    { part: '1.1', scores: null },
    { part: '3', scores: S(6, 6, 6, 6) },
  ]);
  assert.equal(r.marked, 2);
  assert.equal(r.total, 3);
  assert.equal(r.parts['1.2'], null);
  assert.ok(r.score > 0);
});
