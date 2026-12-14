import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toBlock } from './aiFeedback.js';
import { answerScore } from '../../speaking/lib/results.js';

// The shape supabase/functions/feedback returns (version 2).
const feedback = {
  level: 'B1',
  summary: 'A clear answer with one good reason.',
  score_notes: { fluency: 'Steady.', vocabulary: 'Simple words.', grammar: 'Two slips.', task: 'Answered fully.' },
  praise: [{ type: 'phrase', quote: 'on a typical day', why: 'Natural opening.' }],
  corrections: [
    { original: 'After the university', better: 'After university', why: 'No “the” here.', tip: 'at school, at work', type: 'grammar' },
    { original: 'I go', better: 'I go', why: 'same', tip: '', type: 'grammar' }, // not a real change: left out
    { original: 'spend time for reading', better: 'spend time reading', why: 'spend + -ing', tip: '', type: 'grammar' },
    { original: 'very good', better: 'excellent', why: 'stronger', tip: '', type: 'vocabulary' },
  ],
  structure: 'Answer, then a reason, then an example.',
  next_steps: ['Add an example.', 'Use one linking word.'],
  improved_answer: 'On a typical day, I go to university…',
};
const scores = { fluency: 8, vocabulary: 5, grammar: 3, task: 7, overall: 58, level: 'B1' };
const text = 'Well, on a typical day I study. After the university I spend time for reading, uh, it is very good.';

test('AI marks become the 4 criteria bars (0–10 → % and a word)', () => {
  const b = toBlock(feedback, scores, text, answerScore(scores), 30);
  assert.deepEqual(
    b.criteria.map((c) => [c.k, c.v, c.pct, c.tone]),
    [
      ['Fluency', 'Strong', 80, 'good'],
      ['Vocabulary', 'Okay', 50, 'ok'],
      ['Grammar', 'Needs work', 30, 'low'],
      ['Answered the task', 'Good', 70, 'good'],
    ],
  );
  assert.equal(b.criteria[2].note, 'Two slips.');
});

test('the 2 biggest real fixes, a better version, next steps and the summary', () => {
  const b = toBlock(feedback, scores, text, 46, 30);
  assert.deepEqual(
    b.fixes.map((f) => [f.bad, f.good]),
    [
      ['After the university', 'After university'],
      ['spend time for reading', 'spend time reading'],
    ],
  );
  assert.equal(b.fixes[0].why, 'No “the” here. at school, at work');
  assert.equal(b.better, feedback.improved_answer);
  assert.equal(b.nextLevel.tip, feedback.structure);
  assert.equal(b.nextLevel.shape, 'Add an example. Use one linking word.');
  assert.equal(b.summary, feedback.summary);
  assert.equal(b.asks[0], 'Why did I get 46?');
  assert.equal(b.stats.fixes, 3);
  assert.equal(b.stats.strong, 1);
});

test('the transcript gets marks: strong phrase, fix, filler', () => {
  const b = toBlock(feedback, scores, text, 46, 30);
  const kinds = b.marked.filter((p) => typeof p !== 'string').map((p) => Object.keys(p).sort().join('+'));
  assert.ok(kinds.includes('good'));
  assert.ok(kinds.includes('right+wrong'));
  assert.ok(kinds.includes('filler'));
  assert.equal(b.marked.map((p) => (typeof p === 'string' ? p : p.good || p.wrong || p.filler)).join(''), text);
});

test('missing pieces never break the block', () => {
  const b = toBlock(null, null, '', null, 0);
  assert.equal(b.criteria.length, 4);
  assert.deepEqual(b.fixes, []);
  assert.equal(b.better, '');
  assert.deepEqual(b.marked, []);
});
