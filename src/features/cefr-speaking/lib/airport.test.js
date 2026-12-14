import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BOARDING, CHECKPOINTS, askAgain, clearAnswer, stars, tripResult } from './airport.js';

test('a clear answer is a full sentence about you', () => {
  assert.equal(clearAnswer('I am flying to Dubai for work').ok, true);
  assert.equal(clearAnswer('My sister lives in Seoul so I visit her').reason, true);
  assert.equal(clearAnswer('Dubai.').ok, false);
  assert.equal(clearAnswer('The weather there is very nice').ok, false); // not about you
  assert.equal(clearAnswer('').words, 0);
});

test('the staff ask again in plain words', () => {
  assert.match(askAgain(clearAnswer('')), /did not hear/);
  assert.match(askAgain(clearAnswer('To Dubai')), /full sentence/);
  assert.match(askAgain(clearAnswer('The weather there is very nice')), /about yourself/);
});

test('stars and the trip result', () => {
  assert.deepEqual([stars(90), stars(45), stars(5)], [3, 2, 1]);
  assert.deepEqual(tripResult(CHECKPOINTS.length * 2, 70), { flew: true, left: 70, stars: 3 });
  assert.deepEqual(tripResult(5, 0), { flew: false, left: 0, stars: 0 });
  assert.equal(BOARDING, 150);
  assert.equal(CHECKPOINTS.length, 4);
});
