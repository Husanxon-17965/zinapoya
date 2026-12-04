import { test } from 'node:test';
import assert from 'node:assert/strict';
import { levelFor, pointsToNext, toScore75 } from './scale.js';

test('rating scale matches the official table', () => {
  // Spot checks straight from baholash_mezoni.jpg, both columns.
  const rows = [
    [21, 75], [20.5, 73], [18.5, 65], [18, 64], [15.5, 56], [14, 51], [13.5, 50], [11, 43],
    [10.5, 42], [10, 40], [9, 38], [8.5, 37], [8, 35], [5, 26], [3.5, 21], [1, 11], [0.5, 10], [0, 0],
  ];
  for (const [raw, score] of rows) assert.equal(toScore75(raw), score, `raw ${raw}`);
});

test('every half point from 0 to 21 has a score, and scores never go down', () => {
  let last = -1;
  for (let raw = 0; raw <= 21; raw += 0.5) {
    const s = toScore75(raw);
    assert.equal(typeof s, 'number', `raw ${raw}`);
    assert.ok(s >= last, `raw ${raw}: ${s} < ${last}`);
    last = s;
  }
});

test('raw scores are rounded to the nearest half and kept in range', () => {
  assert.equal(toScore75(15.4), 56); // → 15.5
  assert.equal(toScore75(15.2), 54); // → 15
  assert.equal(toScore75(25), 75);
  assert.equal(toScore75(-3), 0);
  assert.equal(toScore75('x'), null);
});

test('levels on the 0–75 scale', () => {
  assert.equal(levelFor(37), 'below');
  assert.equal(levelFor(38), 'B1');
  assert.equal(levelFor(50), 'B1');
  assert.equal(levelFor(51), 'B2');
  assert.equal(levelFor(56), 'B2');
  assert.equal(levelFor(65), 'C1');
  assert.deepEqual(pointsToNext(56), { level: 'C1', points: 9 }); // "9 more points to reach C1"
  assert.equal(pointsToNext(70), null);
});
