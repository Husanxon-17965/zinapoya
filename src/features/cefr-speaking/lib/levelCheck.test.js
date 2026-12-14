import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyCheck, estimate, goalFor, monthsFromNow, planFor, quickAnswerScore } from './levelCheck.js';

test('quick estimate: longer, richer answers score higher; never above 64', () => {
  const none = quickAnswerScore('');
  const short = quickAnswerScore('I like football.');
  const a2 = quickAnswerScore('I live in Tashkent. I like my city. It is big and nice. I go to school.');
  const b1 = quickAnswerScore('I live in Tashkent because my family moved here when I was a child. I think that it is a wonderful city, although the traffic can be terrible in the morning. For example, yesterday I was waiting for the bus for forty minutes.');
  assert.equal(none, 0);
  assert.ok(short < a2 && a2 < b1, `${short} < ${a2} < ${b1}`);
  assert.ok(a2 < 38, `A2-ish answer: ${a2}`);
  assert.ok(b1 >= 38, `B1-ish answer: ${b1}`);
  assert.ok(quickAnswerScore('because although however for example which if would have been was going used to better than '.repeat(10)) <= 64);
});

test('estimate: the AI scores win; else the quick one', () => {
  assert.deepEqual(estimate({ aiScores: [44, 50], texts: ['x'] }), { score: 47, level: 'B1', by: 'ai' });
  assert.deepEqual(estimate({ aiScores: [null, 60] }), { score: 60, level: 'B2', by: 'ai' });
  const q = estimate({ aiScores: [null, null], texts: ['', ''] });
  assert.deepEqual(q, { score: 0, level: 'A2', by: 'quick' });
});

test('goal and plan', () => {
  assert.equal(goalFor('B1', 'B2'), 'B2');
  assert.equal(goalFor('B1', 'C1'), 'C1');
  assert.equal(goalFor('B2', 'B1'), 'C1');
  assert.equal(goalFor('A2', 'B1'), 'B1');
  const now = new Date('2026-12-14T10:00:00Z');
  assert.deepEqual(planFor(10, '2027-02-15', now), { steps: 24, perWeek: 7, weeks: 4, examWeeks: 9, fits: true });
  assert.equal(planFor(5, '2026-12-28', now).fits, false);
  assert.equal(planFor(20, undefined, now).fits, null);
  assert.equal(planFor(20, undefined, now).weeks, 2);
  assert.equal(monthsFromNow(2, now), '2027-02-14');
});

test('applyCheck: the first check or a new stair starts from step 1; the same stair keeps its steps', () => {
  const state = { user: { level: 'B1', goal: 'B2', name: 'Ali', checkedAt: '2026-12-01T00:00:00Z' }, progress: { 1: { passed: true } } };
  const r = { level: 'B1', score: 44, goal: 'B2', minutesPerDay: 10, feeling: 'okay', by: 'quick' };
  assert.deepEqual(applyCheck(state, r).progress, { 1: { passed: true } });
  assert.deepEqual(applyCheck({ ...state, user: { ...state.user, checkedAt: undefined } }, r).progress, {});
  const other = applyCheck(state, { ...r, level: 'A2', goal: 'B1' }, new Date('2026-12-14T00:00:00Z'));
  assert.deepEqual(other.progress, {});
  assert.equal(other.user.checkedAt, '2026-12-14T00:00:00.000Z');
  assert.equal(other.user.name, 'Ali');
});
