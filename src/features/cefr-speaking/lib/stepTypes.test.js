import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FIX_STEP, LISTEN, STRUCTURES, checkpointSteps, fixStepItems, gameFor, listenSentences, readVerdict, structureFor, testResult } from './stepTypes.js';

test('game and listen: one game per block; 5 sentences to repeat', () => {
  assert.deepEqual([0, 1, 2].map((b) => gameFor(b).id), ['market', 'city', 'tug']);
  for (const b of [0, 1, 2]) {
    const l = listenSentences(b, () => 0.4);
    assert.ok(l.length >= 4 && l.length <= LISTEN.count, `block ${b}: ${l.length}`);
  }
});

test('structure checks: the pattern, used for real', () => {
  const [because, pastcont, onehand] = STRUCTURES;
  assert.equal(because.check(because.example).ok, true);
  assert.equal(because.check('I like mornings because they are quiet.').ok, false); // no example
  assert.equal(because.check('Mornings. For example, breakfast.').ok, false);
  assert.equal(pastcont.check(pastcont.example).ok, true);
  assert.equal(pastcont.check('I was walking home and it was cold.').ok, false); // no "when"
  assert.equal(pastcont.check('I walked home when it rained hard.').ok, false); // no was …ing
  assert.equal(onehand.check(onehand.example).ok, true);
  assert.equal(onehand.check('On the one hand it is cheap.').ok, false);
  assert.equal(structureFor(2).id, 'onehand');
});

test('readVerdict: the coach says OK or NO: reason', () => {
  assert.deepEqual(readVerdict('OK'), { ok: true, why: '' });
  assert.deepEqual(readVerdict('NO: "rain" needs the past: it rained.'), { ok: false, why: '"rain" needs the past: it rained.' });
  assert.equal(readVerdict('Hmm, let me think'), null);
});

test('fix step: own mistakes first, then the block’s kind, 5 in all', () => {
  const own = [{ key: 'm1', original: 'I am agree with you', better: 'I agree with you', why: 'x' }];
  const items = fixStepItems(own, 0, () => 0.5);
  assert.equal(items.length, FIX_STEP.count);
  assert.equal(items[0].own, true);
  assert.ok(/\b(the|a|an)\b/i.test(`${items[1].wrong} ${items[1].why}`));
});

test('checkpoint: 2 short questions + one of the block’s part; result by part', () => {
  assert.deepEqual(checkpointSteps(0, () => 0.3).map((s) => s.part), ['1.1', '1.1', '1.2']);
  assert.deepEqual(checkpointSteps(1, () => 0.3).map((s) => s.part), ['1.1', '1.1', '2']);
  assert.deepEqual(checkpointSteps(2, () => 0.3).map((s) => s.part), ['1.1', '1.1', '3']);
  assert.deepEqual(testResult([{ part: '1.1', score: 40 }, { part: '1.1', score: 50 }, { part: '2', score: 28 }, { part: '2', score: null }]), { overall: 37, parts: { 1.1: 45, 2: 28 }, minPart: 28 });
  assert.deepEqual(testResult([]), { overall: 0, parts: {}, minPart: 0 });
});
