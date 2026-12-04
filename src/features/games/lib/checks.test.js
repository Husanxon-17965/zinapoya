import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fixedRight, isDifference, dayShuffle, wordCount } from './checks.js';

test('fix the sentence needs the fixed word', () => {
  const wrong = 'He go to school every day.';
  const right = 'He goes to school every day.';
  assert.equal(fixedRight(['he goes to school every day'], wrong, right), true);
  assert.equal(fixedRight(['he go to school every day'], wrong, right), false);
  assert.equal(fixedRight(['he go goes to school every day'], wrong, right), false);
  assert.equal(fixedRight(['he goes'], wrong, right), false);
});

test('a difference is a full comparison', () => {
  assert.equal(isDifference('In the first picture people are on a train whereas the second shows a plane'), true);
  assert.equal(isDifference('The plane is faster than the train'), true);
  assert.equal(isDifference('a plane'), false);
  assert.equal(isDifference('I can see some people sitting there'), false);
});

test('day shuffle is stable for a day', () => {
  const d = new Date('2026-12-04T10:00:00Z');
  assert.deepEqual(dayShuffle([1, 2, 3, 4, 5], d), dayShuffle([1, 2, 3, 4, 5], d));
  assert.equal(dayShuffle([1, 2, 3, 4, 5], d).length, 5);
  assert.equal(wordCount("I don't know"), 3);
});
