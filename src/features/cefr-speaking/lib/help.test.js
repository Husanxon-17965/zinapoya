import { test } from 'node:test';
import assert from 'node:assert/strict';
import { WARMUP_AFTER, afterAttempt, afterWarmup, bestFix, fixesFor, pointsToGo } from './help.js';
import { buildStair, checkAttempt } from './stair.js';
import { MOCK_BLOCKS } from '../data/mock.js';
import { MODEL_ANSWERS, SPEAK_RETRY, SPEAK_SETS, speakSetFor, warmupQuestion } from '../data/stepContent.js';

const avg = (got, target = 38) => ({ req: { kind: 'avgScore', target }, got, ok: got >= target });
const words = (got) => ({ req: { kind: 'useWords', target: 2 }, got, ok: got >= 2 });

test('best fix = the biggest gap (spec 4.4)', () => {
  assert.equal(bestFix('speak', [avg(26), words(1)]), 'model'); // far below → model answer
  assert.equal(bestFix('speak', [avg(36), words(2)]), 'drill'); // just below → drill the slip
  assert.equal(bestFix('speak', [avg(44), words(1)]), 'words'); // only the words missing
  const quiz = (got) => ({ req: { kind: 'quizCorrect', target: 5 }, got, ok: got >= 5 });
  const said = (ok) => ({ req: { kind: 'matchPct', target: 75 }, got: ok ? 100 : 50, ok });
  assert.equal(bestFix('words', [quiz(6), said(false)]), 'missed');
  assert.equal(bestFix('words', [quiz(3), said(true)]), 'cards');
  for (const type of ['speak', 'words']) for (const f of fixesFor(type)) assert.ok(f.title && f.cta && f.mins, f.id);
});

test('points to go on the main rule', () => {
  assert.equal(pointsToGo([avg(34), words(1)]), 4);
  assert.equal(pointsToGo([avg(40), words(1)]), 0);
});

test('hard tries in a row open a warm-up on the 3rd; passing it resets the count', () => {
  const fail = { passed: false, stars: 0, last: null };
  let p = afterAttempt(undefined, fail);
  assert.deepEqual([p.tries, p.fails, p.warmup], [1, 1, null]);
  p = afterAttempt(p, fail);
  assert.equal(p.warmup, null);
  p = afterAttempt(p, fail);
  assert.deepEqual([p.tries, p.fails, p.warmup], [WARMUP_AFTER, WARMUP_AFTER, 'open']);
  p = afterWarmup(p);
  assert.deepEqual([p.fails, p.warmup], [0, 'done']);
  p = afterAttempt(p, { passed: true, stars: 1, last: null });
  assert.deepEqual([p.passed, p.stars, p.tries, p.fails], [true, 1, 4, 0]);
  // A weaker later try never takes stars or the pass away.
  p = afterAttempt(p, fail);
  assert.deepEqual([p.passed, p.stars], [true, 1]);
});

test('the stair shows the warm-up on the current step only', () => {
  const progress = { 1: { passed: true, stars: 3, tries: 1 }, 2: { passed: false, tries: 3, fails: 3, warmup: 'open' } };
  const stair = buildStair({ from: 'B1', to: 'B2', blocks: MOCK_BLOCKS, progress });
  const s2 = stair.blocks[0].steps[1];
  assert.deepEqual([s2.state, s2.warmup, s2.fails, s2.tries], ['now', true, 3, 3]);
  assert.equal(stair.blocks[0].steps[0].warmup, false);
});

test('stars on a retry: hints on a later try = ★ (spec 4.4)', () => {
  const ok = { results: [{ ok: true }], hintsUsed: true };
  assert.equal(checkAttempt({ tries: 2 }, ok).stars, 1);
  assert.equal(checkAttempt({ tries: 1 }, ok).stars, 2);
  assert.equal(checkAttempt({ tries: 1 }, { results: [{ ok: true }], hintsUsed: false }).stars, 3);
});

test('a retry gets new questions from the same exam part; every exam step has a model answer', () => {
  for (const n of Object.keys(SPEAK_SETS)) {
    const first = speakSetFor(n, 0);
    assert.equal(first, SPEAK_SETS[n]);
    assert.ok(SPEAK_RETRY[n]?.length >= 2, `step ${n} retry sets`);
    for (const v of [1, 2, 3]) {
      const set = speakSetFor(n, v);
      assert.equal(set.part, first.part, `step ${n} try ${v + 1} part`);
      assert.notEqual(set.items[0].prompt + set.items[0].image, first.items[0].prompt + first.items[0].image, `step ${n} try ${v + 1} is new`);
      assert.equal(set.items.length, first.items.length);
    }
    assert.ok(MODEL_ANSWERS[n]?.text.length > 100, `step ${n} model answer`);
  }
  for (const b of [0, 1, 2]) assert.ok(warmupQuestion(b).prompt);
});
