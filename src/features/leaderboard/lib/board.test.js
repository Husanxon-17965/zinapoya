import assert from 'node:assert/strict';
import test from 'node:test';
import { buildBoard, levelOf, moveOf, pointsBetween, streakDays, weeklyGoal } from './board.js';

// Wednesday 2026-12-02, 12:00 Tashkent (07:00 UTC). Week started Monday 2026-11-30.
const NOW = new Date('2026-12-02T07:00:00Z');
const at = (s) => `${s}Z`;

test('points: answers, Part 2/3 bonus, one daily bonus per day, games ÷ 10', () => {
  const attempts = [
    { part: '1.1', mode: 'practice', created_at: at('2026-12-01T05:00:00') },
    { part: '2', mode: 'daily', created_at: at('2026-12-01T06:00:00') },
    { part: '3', mode: 'daily', created_at: at('2026-12-01T07:00:00') },
    { part: '1.1', mode: 'practice', created_at: at('2026-11-20T05:00:00') }, // other week
  ];
  const games = [{ score: 340, created_at: at('2026-12-02T01:00:00') }];
  assert.equal(pointsBetween(attempts, games, new Date(at('2026-11-29T19:00:00')), new Date(8.64e15)), 10 + 15 + 15 + 20 + 34);
});

test('streak counts Tashkent days and survives until the end of the next day', () => {
  const a = (iso) => ({ created_at: iso });
  // 2026-12-01 22:00 UTC is already 2 December in Tashkent.
  assert.equal(streakDays([a('2026-12-01T22:00:00Z'), a('2026-12-01T10:00:00Z'), a('2026-11-30T10:00:00Z')], NOW), 3);
  assert.equal(streakDays([a('2026-12-01T10:00:00Z')], NOW), 1); // yesterday only
  assert.equal(streakDays([a('2026-11-29T10:00:00Z')], NOW), 0);
});

test('board: ranks, moves since yesterday, level and goal', () => {
  const ans = (day, n, extra = {}) => Array.from({ length: n }, () => ({ part: '1.1', mode: 'practice', created_at: at(`${day}T06:00:00`), ...extra }));
  const users = [
    { id: 'a', name: 'Aziz', attempts: ans('2026-12-01', 5), games: [] }, // 50, yesterday
    { id: 'b', name: 'Bek', attempts: [...ans('2026-12-01', 3), ...ans('2026-12-02', 4)], games: [] }, // 70, was 30
    { id: 'me', name: 'Me', attempts: ans('2026-12-01', 2, { scores: { fluency: 6, vocabulary: 6, grammar: 6, task: 6 } }), games: [] }, // 20
    { id: 'z', name: 'Zero', attempts: [], games: [] },
  ];
  const rows = buildBoard(users, 'me', 'week', NOW);
  assert.deepEqual(rows.map((r) => [r.name, r.rank, r.points]), [['Bek', 1, 70], ['Aziz', 2, 50], ['Me', 3, 20]]);
  assert.equal(moveOf(rows[0]), 1); // Bek was 2nd yesterday
  assert.equal(moveOf(rows[1]), -1);
  assert.equal(rows[0].user_id, null); // other students' ids stay hidden
  assert.deepEqual(levelOf(rows[2].level_sum), { score: 47, level: 'B1' }); // 24/40 × 21 = 12.6 → 12.5 → 47
  assert.deepEqual(weeklyGoal(rows), { kind: 'chase', target: 1, need: 51 });
  assert.equal(rows[0].players, 3);
});
