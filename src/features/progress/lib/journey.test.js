import assert from 'node:assert/strict';
import test from 'node:test';
import { bestStreak, dayLevel, inShort, mockSessions, monthlyTrend, months, nextGoal, practiceGrid, samePair, weakTopics, wordStats } from './journey.js';

const marks = (n) => ({ fluency: n, vocabulary: n, grammar: n, task: n }); // all 6 → 24/40 → 12.6 → 47
const at = (d, h = 12) => new Date(`${d}T${String(h).padStart(2, '0')}:00:00`).toISOString();

test('mock tests are grouped into sittings', () => {
  const rows = [
    { mode: 'mock', part: '1.1', created_at: at('2026-11-01', 10), scores: marks(6) },
    { mode: 'mock', part: '2', created_at: at('2026-11-01', 10).replace(':00:00', ':20:00'), scores: marks(6) },
    { mode: 'mock', part: '1.1', created_at: at('2026-11-08', 10), scores: marks(8) },
    { mode: 'practice', part: '1.1', created_at: at('2026-11-08', 11) },
  ];
  const s = mockSessions(rows);
  assert.equal(s.length, 2);
  assert.equal(s[0].rows.length, 2);
  assert.equal(s[0].score, 47);
});

test('streaks, word counts and practice grid', () => {
  const rows = ['2026-11-01', '2026-11-02', '2026-11-03', '2026-11-05'].map((d) => ({ created_at: at(d), transcript: 'I like it, I like tea' }));
  assert.equal(bestStreak(rows), 3);
  assert.deepEqual(wordStats(rows, new Date(at('2026-11-04'))), { total: 3, fresh: 0 }); // "i" is too short to count
  const grid = practiceGrid(rows, 2, new Date(at('2026-11-05')));
  assert.equal(grid.length, 2);
  assert.equal(grid[1].find((d) => d.key === '2026-11-05').n, 1);
  assert.deepEqual([0, 1, 2, 3, 6, 10].map(dayLevel), [0, 1, 1, 2, 3, 4]);
});

test('goal and trend', () => {
  assert.equal(monthlyTrend([{ day: '2026-11-01', value: 40 }, { day: '2026-11-16', value: 45 }, { day: '2026-12-01', value: 50 }]), 10);
  assert.deepEqual(nextGoal(56, 3), { target: 'C1', from: 65, score: 56, need: 9, months: 3 });
  assert.equal(nextGoal(56, -1).months, null);
  assert.deepEqual(nextGoal(70, 1), { done: true, score: 70 });
});

test('months, same question twice and the in-short facts', () => {
  const rows = [
    { id: 'a', question_id: 'p11-1', part: '1.1', created_at: at('2026-10-03'), transcript: 'umm I live in Tashkent umm', duration_sec: 30, scores: marks(5) },
    { id: 'b', question_id: 'p11-2', part: '1.1', created_at: at('2026-10-04'), transcript: 'yes', duration_sec: 10 },
    { id: 'c', question_id: 'p11-1', part: '1.1', created_at: at('2026-12-02'), transcript: 'I live in Tashkent, the capital of Uzbekistan, with my family', duration_sec: 30, scores: marks(7) },
  ];
  const m = months(rows);
  assert.deepEqual(m.map((x) => [x.key, x.index, x.count]), [['2026-12', 2, 1], ['2026-10', 1, 2]]);
  const pair = samePair(rows, '2026-10', '2026-12');
  assert.deepEqual([pair.then.id, pair.now.id], ['a', 'c']);
  assert.equal(samePair(rows, '2026-12', null), null);
  const facts = inShort({ wpm: 10, different: 4, fillers: 2, score: 40 }, { wpm: 22, different: 10, fillers: 0, score: 51 });
  assert.deepEqual(facts, { faster: 120, moreWords: 6, fewerFillers: 2, score: 11 });
});

test('weak topics: lowest averages first, then the least practised', () => {
  const rows = [
    { part: '3', question_id: 'nonexistent', scores: marks(5) },
  ];
  const w = weakTopics(rows);
  assert.equal(w.length, 3);
  assert.ok(w.every((t) => t.avg === null));
});
