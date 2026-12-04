import assert from 'node:assert/strict';
import test from 'node:test';
import { audioIsFull, recordingsToDrop } from './recordings.js';

const row = (i, q, audio = true) => ({ id: `a${i}`, question_id: q, created_at: new Date(Date.UTC(2026, 0, 1) + i * 864e5).toISOString(), recording_path: audio ? `p${i}` : null });

test('keeps the newest recordings and every first answer to a question', () => {
  // a0 = first answer to "x", a1..a5 answer "y" (a1 is y's first answer).
  const rows = [row(0, 'x'), row(1, 'y'), row(2, 'y'), row(3, 'y'), row(4, 'y'), row(5, 'y')];
  assert.deepEqual(recordingsToDrop(rows, 2).map((r) => r.id), ['a3', 'a2']);
});

test('a first answer without audio does not protect a later one', () => {
  const rows = [row(0, 'x', false), row(1, 'x'), row(2, 'x'), row(3, 'x')];
  assert.deepEqual(recordingsToDrop(rows, 2).map((r) => r.id), ['a1']);
});

test('full when the extra recordings reach the limit', () => {
  const rows = [row(0, 'x'), row(1, 'x'), row(2, 'x')];
  assert.equal(audioIsFull(rows, 2), true);
  assert.equal(audioIsFull(rows.slice(0, 2), 2), false);
});
