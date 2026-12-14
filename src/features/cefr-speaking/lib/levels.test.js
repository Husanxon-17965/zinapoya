import { test } from 'node:test';
import assert from 'node:assert/strict';
import { levelForScore, nextLevel, passScore, towardsGoal, weeksUntil } from './levels.js';
import { isFocusPage, sideItemFor, tabFor } from '../routes.js';

test('levels follow spec 4.3', () => {
  assert.equal(levelForScore(0), 'A2');
  assert.equal(levelForScore(37), 'A2');
  assert.equal(levelForScore(38), 'B1');
  assert.equal(levelForScore(50), 'B1');
  assert.equal(levelForScore(51), 'B2');
  assert.equal(levelForScore(64), 'B2');
  assert.equal(levelForScore(65), 'C1');
  assert.equal(levelForScore(99), 'C1');
  assert.equal(passScore('A2'), 30);
  assert.equal(passScore('B1'), 38);
  assert.equal(passScore('B2'), 51);
  assert.equal(passScore('C1'), 65);
  assert.equal(nextLevel('B1'), 'B2');
  assert.equal(nextLevel('C2'), null);
});

test('level card numbers: 44 towards B2 = 7 points, 86%', () => {
  assert.deepEqual(towardsGoal(44, 'B2'), { goal: 'B2', points: 7, pct: 86 });
  assert.equal(towardsGoal(60, 'B2').points, 0);
});

test('weeks until the exam', () => {
  const now = new Date('2026-12-13T12:00:00Z');
  assert.equal(weeksUntil('2027-02-14', now), 9);
  assert.equal(weeksUntil('2026-01-01', now), 0);
  assert.equal(weeksUntil(undefined, now), null);
});

test('menus light the right item', () => {
  assert.equal(sideItemFor('/cefr/speaking'), 'home');
  assert.equal(sideItemFor('/cefr/speaking/'), 'home');
  assert.equal(sideItemFor('/cefr/speaking/words/idioms'), 'words');
  assert.equal(sideItemFor('/cefr/speaking/step/9/q/1'), 'stair');
  assert.equal(sideItemFor('/cefr/speaking/coach'), null);
  assert.equal(tabFor('/cefr/speaking/mock'), 'home');
  assert.equal(tabFor('/cefr/speaking/leaderboard'), 'ranks');
  assert.equal(tabFor('/cefr/speaking/results'), 'me');
  assert.equal(isFocusPage('/cefr/speaking/step/9'), true);
  assert.equal(isFocusPage('/cefr/speaking/check'), true);
  assert.equal(isFocusPage('/cefr/speaking/stair'), false);
});
