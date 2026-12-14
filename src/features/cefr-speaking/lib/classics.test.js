import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FIX, cluesIn, debateCards, fixDiff, fixRound, fixStars, shadowRound, shadowScore, debateScore, detectiveStars, judgeDifference, planUsed, rapidPoints, rapidStars, storyScore } from './classics.js';

test('rapid fire: full answers score by speed, a 3-answer streak doubles', () => {
  assert.deepEqual(rapidPoints('I get up at seven', 8, 0), { points: 23, full: true, streak: 1, onFire: false });
  assert.equal(rapidPoints('Yes I do', 9, 2).points, 10); // short: 10, streak ends
  assert.equal(rapidPoints('Yes I do', 9, 2).streak, 0);
  assert.equal(rapidPoints('', 5).points, 0);
  const third = rapidPoints('I like it very much', 5, 2);
  assert.deepEqual([third.onFire, third.points], [true, 40]);
  assert.deepEqual([rapidStars(9), rapidStars(6), rapidStars(3), rapidStars(1)], [3, 2, 1, 0]);
});

test('picture detective: a difference must be a full comparison, and new', () => {
  const found = ['In the first picture people are inside, whereas in the second they are outside'];
  assert.equal(judgeDifference('In the first picture it is sunny, whereas in the second it is raining', found), 'found');
  assert.equal(judgeDifference('In the first picture people are inside whereas in the second they are outside', found), 'again');
  assert.equal(judgeDifference('People and a park', found), 'not');
  assert.deepEqual([detectiveStars(5), detectiveStars(3), detectiveStars(1), detectiveStars(0)], [3, 2, 1, 0]);
});

test('clue cards: what a difference is about', () => {
  assert.deepEqual(cluesIn('The man is running in the park, whereas the woman looks happy'), ['people', 'place', 'action', 'feeling']);
  assert.deepEqual(cluesIn('It is sunny in one, but cold in the other'), ['weather']);
});

test('story builder: past-tense verbs score, and the plan check sees which notes were used', () => {
  const story = 'Two years ago I moved to Tashkent. I was nervous, but I met my teacher and we decided to practise. In the end I felt proud.';
  const r = storyScore(story);
  assert.ok(r.verbs.includes('moved') && r.verbs.includes('decided') && r.verbs.includes('felt'));
  assert.equal(r.score, r.verbs.length * 50 + r.words);
  assert.equal(storyScore('').score, 0);
  const plan = { when: 'two years ago', where: 'Tashkent', who: 'teacher', feel: 'proud', lesson: 'practice helps' };
  assert.deepEqual(planUsed(plan, story), ['when', 'where', 'who', 'feel']);
});

test('debate arena: mixed cards; score = sorting + linking phrases + words', () => {
  const topic = { for: ['a', 'b'], against: ['c'] };
  const cards = debateCards(topic, () => 0.5);
  assert.equal(cards.length, 3);
  assert.deepEqual(cards.map((c) => c.side).sort(), ['against', 'for', 'for']);
  const d = debateScore(4, 'Firstly, it is cheap. However, it is slow. To sum up, in my opinion it is good.');
  assert.deepEqual(d.used, ['however', 'firstly', 'to sum up', 'in my opinion']);
  assert.equal(d.stars, 2);
  assert.equal(d.score, 4 * 50 + 4 * 100 + d.words);
});

test('shadowing: 6 sentences of 5–13 words; score = average match × 3', () => {
  const r = shadowRound('mix', () => 0.3);
  assert.equal(r.length, 6);
  assert.deepEqual(shadowScore([1, 0.8, 0.9]), { avg: 90, score: 270, stars: 3 });
  assert.equal(shadowScore([]).score, 0);
});

test('fix the sentence: own mistakes first (up to 4), and the repair diff', () => {
  const mine = Array.from({ length: 6 }, (_, i) => ({ key: `m${i}`, original: `I am agree with you ${i}`, better: `I agree with you ${i}`, why: 'x' }));
  const r = fixRound(mine, Math.random);
  assert.equal(r.length, FIX.round);
  assert.equal(r.filter((x) => x.own).length, 4);
  const d = fixDiff('He go to school every day.', 'He goes to school every day.');
  assert.deepEqual(d.wrong.filter((x) => x.mark).map((x) => x.w), ['go']);
  assert.deepEqual(d.right.filter((x) => x.mark).map((x) => x.w), ['goes']);
  const e = fixDiff('I am agree with this idea.', 'I agree with this idea.');
  assert.deepEqual(e.wrong.filter((x) => x.mark).map((x) => x.w), ['am']);
  assert.equal(e.right.filter((x) => x.mark).length, 0);
  assert.deepEqual([fixStars(9), fixStars(6), fixStars(3), fixStars(2)], [3, 2, 1, 0]);
});
