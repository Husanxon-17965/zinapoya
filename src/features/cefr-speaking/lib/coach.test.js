import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONTEXT_MAX, STARTS, aboutAnswer, aboutMe, forServer, splitTry } from './coach.js';

const S = (n) => ({ fluency: n, vocabulary: n, grammar: n, task: n });
const att = (part, n, corrections = []) => ({ part, scores: S(n), question_text: 'Q?', transcript: 'I go to university after the work.', feedback: { corrections } });

test('the coach knows the level, goal, average, weakest part and recent mistakes', () => {
  const me = aboutMe([att('1.1', 8), att('3', 4, [{ original: 'after the work', better: 'after work' }])], { level: 'B1', goal: 'B2', weeks: 9 });
  assert.match(me, /^I am B1, aiming for B2 in 9 weeks\./);
  assert.match(me, /My average is \d+\/75/);
  assert.match(me, /Weakest part: Part 3/);
  assert.match(me, /after the work → after work/);
  assert.equal(aboutMe([], null), '');
});

test('one answer in a few lines', () => {
  const s = aboutAnswer(att('2', 6, [{ original: 'a', better: 'b' }]));
  assert.match(s, /My answer to Part 2: "Q\?"/);
  assert.match(s, /fluency 6, vocabulary 6/);
  assert.match(s, /I said: "I go to university/);
  assert.equal(aboutAnswer(null), '');
});

test('context goes in front of the first message only, within 800 characters', () => {
  const msgs = forServer(
    [
      { role: 'user', text: 'Why?' },
      { role: 'model', text: 'Because.' },
    ],
    'x'.repeat(2000),
  );
  assert.ok(msgs[0].text.startsWith('['));
  assert.ok(msgs[0].text.endsWith('Why?'));
  assert.ok(msgs[0].text.length <= CONTEXT_MAX);
  assert.equal(msgs[1].text, 'Because.');
  assert.equal(forServer([{ role: 'user', text: 'Hi' }], '')[0].text, 'Hi');
});

test('"Try saying" gets its own box', () => {
  const r = splitTry('Good start.\n\nTry saying: “I usually get up at seven.”\nWell done.');
  assert.equal(r.say, 'I usually get up at seven.');
  assert.ok(!r.body.includes('Try saying'));
  assert.deepEqual(splitTry('No example here.'), { body: 'No example here.', say: '' });
});

test('start chips: plan my week uses the exam date and the stair', () => {
  const plan = STARTS.find((s) => s.id === 'plan').message({ weeks: 9, minutesPerDay: 10, step: 9, total: 24, passed: 8 });
  assert.match(plan, /exam is in 9 weeks/);
  assert.match(plan, /step 9 of 24 on my stair \(8 passed\)/);
  const explain = STARTS.find((s) => s.id === 'explain');
  assert.equal(explain.needs({ lastMarked: null }), false);
});
