import { test } from 'node:test';
import assert from 'node:assert/strict';
import { WHY, ZONES, botKick, keeperColumn, kickResult, matchResult, shotQuality } from './penalty.js';

test('the shot depends on the answer: words → miss, weak, good, power', () => {
  assert.equal(shotQuality(''), 'miss');
  assert.equal(shotQuality('Yes, trains.'), 'miss');
  assert.equal(shotQuality('I like trains a lot'), 'weak');
  assert.equal(shotQuality('I usually get up at seven on weekdays'), 'good');
  assert.equal(shotQuality('I get up early because my classes start at eight'), 'power');
  assert.equal(shotQuality('I like trains, for example the fast one to Samarkand'), 'power');
  // A long full answer is a power shot too.
  assert.equal(shotQuality('On weekdays I get up at seven and then I have a quick breakfast with my family at home'), 'power');
});

test('the keeper: weak shots are saved if he guesses the side; good ones only low; power never', () => {
  const topLeft = ZONES.find((z) => z.col === 0 && z.row === 0).id;
  const lowLeft = ZONES.find((z) => z.col === 0 && z.row === 1).id;
  assert.equal(kickResult('miss', topLeft, 2), 'wide');
  assert.equal(kickResult('weak', topLeft, 0), 'saved');
  assert.equal(kickResult('weak', topLeft, 1), 'goal');
  assert.equal(kickResult('good', topLeft, 0), 'goal');
  assert.equal(kickResult('good', lowLeft, 0), 'saved');
  assert.equal(kickResult('power', lowLeft, 0), 'goal');
  for (const [res, map] of Object.entries(WHY)) for (const [q, line] of Object.entries(map)) assert.ok(line.length > 10, `${res} ${q}`);
});

test('keeper columns and the bot come from a random number', () => {
  assert.deepEqual([0, 0.34, 0.7, 0.9999].map(keeperColumn), [0, 1, 2, 2]);
  assert.equal(botKick(0.5), true);
  assert.equal(botKick(0.7), false);
});

test('match result: more goals wins; 3 goals reaches a step target', () => {
  const kicks = (you, bot) => Array.from({ length: 5 }, (_, i) => ({ result: i < you ? 'goal' : 'saved', bot: i < bot }));
  assert.deepEqual(matchResult(kicks(4, 3)), { you: 4, bot: 3, outcome: 'win', target: true });
  assert.equal(matchResult(kicks(2, 2)).outcome, 'draw');
  assert.equal(matchResult(kicks(1, 3)).outcome, 'loss');
  assert.equal(matchResult(kicks(2, 0)).target, false);
});
