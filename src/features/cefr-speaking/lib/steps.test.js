import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildQuiz } from './quiz.js';
import { average, xpForPass } from './run.js';
import { allSteps, buildStair } from './stair.js';
import { MOCK_BLOCKS } from '../data/mock.js';
import { SPEAK_SETS, WORD_SETS, blockWords, sampleScore } from '../data/stepContent.js';

const steps = allSteps(buildStair({ from: 'B1', to: 'B2', blocks: MOCK_BLOCKS, progress: {} }));

test('every words step has 6 words, every exam-questions step has real questions', () => {
  for (const s of steps.filter((x) => x.type === 'words')) {
    assert.equal(WORD_SETS[s.n]?.length, 6, `step ${s.n}`);
    for (const w of WORD_SETS[s.n]) assert.ok(w.text && w.meaning && w.example && w.parts.length, w.id);
  }
  for (const s of steps.filter((x) => x.type === 'speak')) {
    const set = SPEAK_SETS[s.n];
    assert.ok(set && set.items.length, `step ${s.n}`);
    assert.equal(set.part, s.part, `step ${s.n} part`);
    for (const it of set.items) assert.ok(it.prompt && it.prep > 0 && it.speak > 0, `step ${s.n}`);
  }
  // Part 1.1 and 1.2 have 3 questions; Part 2 and 3 one task of 1 + 2 minutes.
  assert.equal(SPEAK_SETS[2].items.length, 3);
  assert.equal(SPEAK_SETS[6].items.length, 3);
  assert.deepEqual([SPEAK_SETS[10].items.length, SPEAK_SETS[10].items[0].prep, SPEAK_SETS[10].items[0].speak], [1, 60, 120]);
  assert.equal(SPEAK_SETS[18].items[0].kind, 'debate');
  assert.equal(blockWords(1), WORD_SETS[9]);
});

test('quiz: one question per word, the answer is always among 3 different options', () => {
  const words = WORD_SETS[9];
  for (const seed of [1, 2, 3]) {
    const quiz = buildQuiz(words, seed);
    assert.equal(quiz.length, 6);
    for (const q of quiz) {
      assert.equal(q.options.length, 3);
      assert.equal(new Set(q.options).size, 3);
      assert.ok(q.options.includes(q.answer));
    }
  }
});

test('XP (spec 4.5): +10 for a pass, +5 more with 3 stars, only the first time', () => {
  assert.equal(xpForPass(3, true), 15);
  assert.equal(xpForPass(2, true), 10);
  assert.equal(xpForPass(3, false), 0);
});

test('sample scores: a very short answer scores low', () => {
  assert.equal(sampleScore(0, 0.1), 26);
  assert.ok(sampleScore(0, 0.9) >= 38);
  assert.equal(average([47, 51, 49]), 49);
  assert.equal(average([]), 0);
});
