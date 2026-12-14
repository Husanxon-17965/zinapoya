import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CRUISE, DRIVE, LIGHT_EVERY, SLOW, countLinks, driveResult, isGreen, lightAt, linksUsed, newCar, stepCar, targetSpeed } from './drive.js';

test('linking words are counted, every use', () => {
  assert.equal(countLinks('First of all we went to the sea. Then we swam, and after that we ate because we were hungry.'), 4);
  assert.deepEqual(linksUsed('Then then THEN, so'), ['then', 'so']);
  assert.equal(countLinks(''), 0);
});

test('speed: talking = cruise, short pause = slow, long pause = stop', () => {
  assert.equal(targetSpeed(0.5), CRUISE);
  assert.equal(targetSpeed(2), SLOW);
  assert.equal(targetSpeed(4), 0);
});

test('lights: light n is green after n+1 linking words', () => {
  assert.equal(lightAt(0), LIGHT_EVERY);
  assert.equal(isGreen(0, 0), false);
  assert.equal(isGreen(0, 1), true);
  assert.equal(isGreen(2, 2), false);
});

/** Drive for `secs` with a fixed input, in 0.1 s steps. */
const drive = (car, secs, input) => {
  let c = car;
  for (let i = 0; i < secs * 10; i++) c = stepCar(c, 0.1, typeof input === 'function' ? input(i / 10) : input);
  return c;
};

test('a red light stops the car until a linking word comes', () => {
  const c = drive(newCar(), 20, { sinceWord: 0, links: 0 });
  assert.equal(c.waiting, true);
  assert.equal(Math.round(c.pos), LIGHT_EVERY - 4);
  const go = drive(c, 5, { sinceWord: 0, links: 1 });
  assert.ok(go.pos > LIGHT_EVERY);
  assert.equal(go.waiting, false);
});

test('a long pause stalls the car (counted once per pause)', () => {
  let c = drive(newCar(), 3, { sinceWord: 0, links: 5 });
  c = drive(c, 5, { sinceWord: 5, links: 5 });
  assert.equal(c.speed, 0);
  assert.equal(c.stalled, true);
  assert.equal(c.stalls, 1);
  c = drive(c, 2, { sinceWord: 0, links: 5 });
  c = drive(c, 5, { sinceWord: 5, links: 5 });
  assert.equal(c.stalls, 2);
});

test('a fluent 90 seconds with a linking word every light beats 1 km; a halting one does not', () => {
  const good = drive(newCar(), DRIVE, { sinceWord: 0.5, links: 20 });
  assert.ok(driveResult(good, 20).win);
  assert.ok(good.pos > 1300);
  const halting = drive(newCar(), DRIVE, (t) => ({ sinceWord: t % 6, links: 3 }));
  assert.equal(driveResult(halting, 3).win, false);
});
