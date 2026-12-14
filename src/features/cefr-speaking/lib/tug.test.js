import { test } from 'node:test';
import assert from 'node:assert/strict';
import { END, ROUNDS, botPull, moveFlag, pullOf, topicWords, tugResult, tugTip } from './tug.js';

const ST = 'Public transport should be free.';

test('topic words come from the statement', () => {
  assert.deepEqual(topicWords(ST).sort(), ['free', 'public', 'transport']);
});

test('pull strength: slip, short, full, reason, link, on topic', () => {
  assert.equal(pullOf('', ST).slip, true);
  assert.equal(pullOf('No way', ST).pull, 0);
  assert.equal(pullOf('Buses are too slow', ST).pull, 10);
  assert.equal(pullOf('I think buses in my city are often late and crowded', ST).pull, 20 + 10); // full + link ("I think")
  assert.equal(pullOf('Free buses help poor families because tickets are expensive for them', ST).pull, 20 + 15 + 5);
  assert.equal(pullOf('For example, free public transport means fewer cars because people leave them at home', ST).pull, 20 + 15 + 10 + 5);
});

test('the bot pulls 14–26; the flag stays on the rope', () => {
  assert.equal(botPull(0), 14);
  assert.equal(botPull(1), 26);
  assert.equal(moveFlag(90, 50, 14), END);
  assert.equal(moveFlag(-90, 0, 26), -END);
  assert.equal(moveFlag(0, 40, 20), 20);
});

test('result: reach your end, or be ahead after the last round', () => {
  assert.equal(tugResult(END, 2), 'win');
  assert.equal(tugResult(-END, 2), 'loss');
  assert.equal(tugResult(30, 3), null);
  assert.equal(tugResult(30, ROUNDS), 'win');
  assert.equal(tugResult(-5, ROUNDS), 'loss');
  assert.equal(tugResult(0, ROUNDS), 'draw');
});

test('a tip for the strongest thing missing', () => {
  assert.match(tugTip(pullOf('', ST)), /slips/);
  assert.match(tugTip(pullOf('Buses are slow and old in my town', ST)), /reason/);
  assert.match(tugTip(pullOf('Buses are slow because the roads are full of cars', ST)), /example/);
});
