import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PEOPLE, BUYERS, buyerLine, dayResult, sale } from './market.js';

test('coins: walk away, short, full, reason tip, quick bonus', () => {
  assert.deepEqual(sale('', 0.9), { coins: 0, mood: 'leaves', good: false, reason: false, quick: false, double: false, streak: 0 });
  assert.equal(sale('Yes I do', 0.9).coins, 1);
  assert.equal(sale('I usually get up at seven on weekdays', 0.3).coins, 3);
  assert.equal(sale('I usually get up at seven on weekdays', 0.8).coins, 4); // quick
  assert.equal(sale('I get up early because my classes start at eight', 0.3).coins, 5); // tip
  assert.equal(sale('I get up early because my classes start at eight', 0.8).coins, 6);
});

test('3 good answers in a row: double coins; a weak answer ends the streak', () => {
  const full = 'I usually get up at seven on weekdays';
  let s = sale(full, 0.3, 0);
  assert.equal(s.streak, 1);
  s = sale(full, 0.3, s.streak);
  assert.equal(s.double, false);
  s = sale(full, 0.3, s.streak);
  assert.deepEqual([s.streak, s.double, s.coins], [3, true, 6]);
  assert.equal(sale('Yes', 0.9, 5).streak, 0);
});

test('the day: total, sold, walked away, best sale, a good day at 15', () => {
  const sales = [sale('I get up early because my classes start at eight', 0.8), sale('Yes', 0.5), sale('I usually get up at seven on weekdays', 0.2, 1), sale('Fine thanks', 0.2)];
  const d = dayResult(sales);
  assert.equal(d.coins, 6 + 0 + 3 + 0);
  assert.equal(d.sold, 2);
  assert.equal(d.left, 2);
  assert.equal(d.best.coins, 6);
  assert.equal(d.target, false);
  assert.equal(dayResult(Array.from({ length: 3 }, () => ({ coins: 5, mood: 'happy' }))).target, true);
});

test('every buyer has a name and colours; every result has a line', () => {
  assert.ok(PEOPLE.length >= BUYERS);
  for (const s of [sale('', 1), sale('Yes I do', 1), sale('I like it because it is fun and cheap', 1), sale('I like it a lot every single day', 0)]) assert.ok(buyerLine(s).length > 10);
});
