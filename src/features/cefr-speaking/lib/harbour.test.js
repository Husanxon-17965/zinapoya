import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FINISH, RIVAL_AT_END, findPhrases, legDistance, raceResult, rivalAt } from './harbour.js';

test('comparing phrases are found, with repeats counted', () => {
  assert.deepEqual(findPhrases('Both pictures show people. In the first picture they are happy, whereas in the second picture they look tired. Both are outside.'), {
    both: 2,
    whereas: 1,
    'in the first picture': 2,
  });
  assert.deepEqual(findPhrases('The train is faster than the plane and more comfortable than a bus, but not as cheap as walking.'), {
    '-er than': 1,
    'more … than': 1,
    'as … as': 1,
  });
  assert.deepEqual(findPhrases(''), {});
});

test('a leg sails by words (capped) and phrases (new ones push harder)', () => {
  assert.deepEqual(legDistance(''), { distance: 0, words: 0, phrases: {} });
  const plain = legDistance('I see two pictures with people in a park');
  assert.equal(plain.distance, Math.round(9 * 0.35 * 10) / 10);
  const rich = legDistance('Both pictures show families, whereas the first one is in a city. Both look happy.');
  assert.ok(rich.distance > plain.distance + 10);
  const long = legDistance('word '.repeat(200));
  assert.equal(long.distance, 60 * 0.35);
});

test('the rival sails steadily to 90; beat it or reach the finish', () => {
  assert.equal(rivalAt(0, 105), 0);
  assert.equal(rivalAt(105, 105), RIVAL_AT_END);
  assert.equal(rivalAt(200, 105), RIVAL_AT_END);
  assert.equal(raceResult(FINISH), 'win');
  assert.equal(raceResult(91), 'win');
  assert.equal(raceResult(60), 'loss');
});

test('a good B1 race wins, a thin one loses', () => {
  const good = 'Both pictures show people travelling. In the first picture they are on a plane, whereas in the second picture they are on a train. The train looks more comfortable than the plane and it is cheaper than flying. I think trains are better.';
  const thin = 'I see a plane and a train. People are sitting.';
  const three = (s) => legDistance(s).distance * 3;
  assert.equal(raceResult(three(good)), 'win');
  assert.equal(raceResult(three(thin)), 'loss');
});
