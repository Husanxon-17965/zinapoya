import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BLOCK_ORDER, allSteps, blockStatus, buildStair, checkAttempt, requirementsFor, stairSummary } from './stair.js';
import { MOCK_BLOCKS, MOCK_PROGRESS } from '../data/mock.js';

const build = (progress = MOCK_PROGRESS) => buildStair({ from: 'B1', to: 'B2', blocks: MOCK_BLOCKS, progress });

test('a stair is 24 steps in 3 blocks of 8, in the spec order', () => {
  const stair = build();
  assert.equal(stair.blocks.length, 3);
  assert.equal(allSteps(stair).length, 24);
  assert.deepEqual(stair.blocks[0].steps.map((s) => s.type), BLOCK_ORDER);
  assert.deepEqual(stair.blocks[1].steps.map((s) => s.type), BLOCK_ORDER);
  // Block 3 ends with the stair test instead of a checkpoint.
  assert.equal(stair.blocks[2].steps[7].type, 'final');
  assert.deepEqual(allSteps(stair).map((s) => s.n), Array.from({ length: 24 }, (_, i) => i + 1));
});

test('mock progress: 8 passed, 19 stars, step 9 next, the rest locked', () => {
  const stair = build();
  const sum = stairSummary(stair);
  assert.equal(sum.passed, 8);
  assert.equal(sum.stars, 19);
  assert.equal(sum.maxStars, 72);
  assert.equal(sum.current.n, 9);
  assert.equal(sum.current.type, 'words');
  assert.equal(sum.current.title, 'Travel words');
  assert.deepEqual(sum.upNext.map((s) => s.type), ['speak', 'game', 'listen']);
  assert.ok(allSteps(stair).slice(9).every((s) => s.state === 'locked'));
});

test('steps unlock in order: only the first unpassed step is open', () => {
  const stair = build({});
  const steps = allSteps(stair);
  assert.equal(steps[0].state, 'now');
  assert.equal(steps.filter((s) => s.state === 'now').length, 1);
  assert.equal(steps[0].stars, 0);
});

test('block labels', () => {
  const stair = build();
  assert.equal(blockStatus(stair.blocks[0], 0).label, 'Done ✓');
  assert.equal(blockStatus(stair.blocks[1], 1).label, 'You are here');
  assert.deepEqual(blockStatus(stair.blocks[2], 2), { kind: 'locked', label: 'Opens after block {n}', n: 2 });
});

test('pass rules use the level numbers (spec 4.2, 4.3)', () => {
  assert.equal(requirementsFor('speak', 'B1', 'B2')[0].target, 38);
  assert.equal(requirementsFor('speak', 'B2', 'C1')[0].target, 51);
  assert.equal(requirementsFor('final', 'B1', 'B2')[0].target, 51);
  assert.deepEqual(requirementsFor('check', 'B1', 'B2').map((r) => [r.kind, r.target]), [['avgScore', 38], ['partMin', 30]]);
  assert.equal(requirementsFor('words', 'B1', 'B2')[0].target, 5);
});

test('stars: 3 with no hints, 2 with hints, 1 on a guided retry, 0 when not passed', () => {
  const ok = { results: [{ ok: true }, { ok: true }] };
  assert.deepEqual(checkAttempt({ tries: 1 }, { ...ok, hintsUsed: false }), { passed: true, stars: 3 });
  assert.deepEqual(checkAttempt({ tries: 1 }, { ...ok, hintsUsed: true }), { passed: true, stars: 2 });
  assert.deepEqual(checkAttempt({ tries: 2 }, { ...ok, hintsUsed: true }), { passed: true, stars: 1 });
  assert.deepEqual(checkAttempt({ tries: 1 }, { results: [{ ok: true }, { ok: false }], hintsUsed: false }), { passed: false, stars: 0 });
});
