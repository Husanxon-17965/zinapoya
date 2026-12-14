import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HIRED_AT, JOBS, answerPoints, hired, impression, interviewTip, pastVerbs, reaction } from './interview.js';

const GOOD =
  'Two years ago I moved to Tashkent for university. At first it was hard because I knew nobody, but I joined a club and met new friends. We travelled together and I decided to stay. In the end, I learned to be independent.';

test('past-tense verbs: regular and irregular, without adjectives like "tired"', () => {
  assert.deepEqual(pastVerbs('I moved there and I was tired, but I decided to stay. We went home.'), ['moved', 'was', 'decided', 'went']);
  assert.deepEqual(pastVerbs('I need a red bed'), []);
});

test('a full story scores high; a short present answer scores low', () => {
  const g = answerPoints(GOOD);
  assert.equal(g.full, true);
  assert.equal(g.time, true);
  assert.equal(g.feeling, true);
  assert.ok(g.past.length >= 4);
  assert.equal(g.points, 8 + 12 + 5 + 5);
  const s = answerPoints('I like my job. It is good.');
  assert.equal(s.points, 0);
  assert.equal(answerPoints('Last summer I worked in a café and I made coffee for people every day there.').points, 4 + 6 + 5);
});

test('impression and hiring: 60% of 4 × 30 points', () => {
  const g = answerPoints(GOOD);
  assert.equal(impression([g, g, g, g]), 100);
  assert.equal(hired([g, g, g, answerPoints('')]), true);
  assert.equal(hired([g, answerPoints(''), answerPoints(''), answerPoints('')]), false);
  assert.equal(HIRED_AT, 60);
});

test('reactions, tips and jobs', () => {
  assert.equal(reaction(answerPoints(GOOD)), 'happy');
  assert.equal(reaction(answerPoints('')), 'unsure');
  assert.match(interviewTip(answerPoints('I like it.')), /real story/);
  assert.match(interviewTip(answerPoints('I like my city very much because it is big and the people there are kind to me')), /past/);
  assert.match(interviewTip(answerPoints(GOOD)), /great story/);
  assert.equal(JOBS.length, 4);
});
