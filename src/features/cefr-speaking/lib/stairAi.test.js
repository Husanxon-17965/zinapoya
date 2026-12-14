import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aiStepFor, answerMark, stepMarking, wordsUsedIn } from './stairAi.js';

test('aiStepFor: the question text the AI sees, for each kind', () => {
  const q = aiStepFor(2, 0, '1.1', { kind: 'question', prompt: 'When do you wake up?', speak: 30 }, 1);
  assert.deepEqual(q, { part: '1.1', questionId: 'stair-2-0-1', questionText: 'When do you wake up?', prompt: 'When do you wake up?', label: 'When do you wake up?', speak: 30 });
  const c = aiStepFor(18, 1, '2', { kind: 'card', title: 'A trip', bullets: ['Where?', 'Why?'], speak: 120 }, 1);
  assert.equal(c.questionText, 'A trip. Where? Why?');
  assert.equal(c.label, 'A trip');
  const d = aiStepFor(22, 0, '3', { kind: 'debate', prompt: 'Cars should be banned.', for: ['clean air'], against: ['jobs'], speak: 120 }, 1);
  assert.equal(d.questionText, 'Cars should be banned. For: clean air Against: jobs');
});

test('answerMark: AI score, silence, waiting, error, or the sample', () => {
  assert.deepEqual(answerMark({ status: 'done', score: 47 }, 40), { kind: 'ai', score: 47 });
  assert.deepEqual(answerMark({ status: 'silent' }, 40), { kind: 'silent', score: 0 });
  assert.deepEqual(answerMark({ status: 'scoring' }, 40), { kind: 'pending', score: null });
  assert.deepEqual(answerMark({ status: 'error' }, 40), { kind: 'error', score: null });
  assert.deepEqual(answerMark({ status: 'no-ai' }, 40), { kind: 'sample', score: 40 });
  assert.deepEqual(answerMark(null, 40), { kind: 'sample', score: 40 });
});

test('stepMarking: real scores when there are any; errors left out; sample when no AI', () => {
  const ai = (s) => answerMark({ status: 'done', score: s }, 0);
  assert.deepEqual(stepMarking([ai(40), ai(50), answerMark({ status: 'silent' }, 0)]), { mode: 'ai', pending: 0, errors: 0, scores: [40, 50, 0], avg: 30 });
  assert.equal(stepMarking([ai(40), answerMark({ status: 'error' }, 0)]).avg, 40);
  assert.equal(stepMarking([ai(40), answerMark({ status: 'listening' }, 0)]).pending, 1);
  const sample = stepMarking([answerMark(null, 44), answerMark({ status: 'no-ai' }, 38)]);
  assert.deepEqual([sample.mode, sample.avg], ['sample', 41]);
  // every answer failed: fall back to the samples
  const failed = stepMarking([answerMark({ status: 'error' }, 0)], [36]);
  assert.deepEqual([failed.mode, failed.avg], ['sample', 36]);
});

test('wordsUsedIn: the block words found in what was said, with endings and phrases', () => {
  const words = [
    { id: 'w1', text: 'commute' },
    { id: 'w2', text: 'routine' },
    { id: 'w3', text: 'run late' },
    { id: 'w4', text: 'alarm' },
    { id: 'w5', text: "can't stand" },
  ];
  const said = ['I commuted by bus and I was running late again.', "My morning routine is simple. I can't stand noise."];
  assert.deepEqual(wordsUsedIn(said, words), ['w1', 'w2', 'w3', 'w5']);
  assert.deepEqual(wordsUsedIn([''], words), []);
  assert.deepEqual(wordsUsedIn(['Slowly I got used to it and took part in everything.'], [{ id: 'a', text: 'get used to' }, { id: 'b', text: 'take part' }]), ['a', 'b']);
});
