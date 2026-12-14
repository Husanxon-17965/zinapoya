import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cleanCode, fromServer, initials, meSummary, ordinal, sampleBoard, SAMPLE_FRIENDS } from './board.js';

test('ordinals and initials', () => {
  assert.deepEqual([1, 2, 3, 4, 6, 11, 12, 13, 21, 22, 101].map(ordinal), ['1st', '2nd', '3rd', '4th', '6th', '11th', '12th', '13th', '21st', '22nd', '101st']);
  assert.equal(initials('Madina Rahimova'), 'MR');
  assert.equal(initials('aziz'), 'A');
  assert.equal(initials(''), '?');
});

test('a real board row becomes a page row (level from the AI criteria, below B1 → A2)', () => {
  const r = fromServer({ rank: 2, name: 'Aziz T.', points: 236, is_me: false, level_sum: null, avatar_url: null });
  assert.deepEqual(r, { rank: 2, name: 'Aziz T.', initials: 'AT', level: null, xp: 236, me: false, avatar: null });
  assert.equal(fromServer({ rank: 1, name: 'X', points: 1, level_sum: 5 }).level, 'A2');
});

test('"You this week": XP to pass the next person up, and how many steps that is', () => {
  const rows = sampleBoard(SAMPLE_FRIENDS, { name: 'You', level: 'B1', xp: 185 });
  assert.deepEqual(
    rows.map((r) => [r.rank, r.xp, r.me]),
    [
      [1, 260, false],
      [2, 185, true],
      [3, 150, false],
      [4, 132, false],
      [5, 40, false],
    ],
  );
  assert.deepEqual(meSummary(rows, 10), { rank: 2, xp: 185, need: 76, steps: 8, top: false });
  assert.equal(meSummary(sampleBoard(SAMPLE_FRIENDS, { name: 'You', level: 'B1', xp: 999 })).top, true);
  assert.equal(meSummary(rows.filter((r) => !r.me)), null);
  // A tie with the person above: one more point is enough.
  assert.equal(meSummary([{ rank: 1, xp: 50, me: false }, { rank: 1, xp: 50, me: true }]).top, true);
});

test('class codes: 6 letters or numbers, any case, spaces ignored', () => {
  assert.equal(cleanCode('zp4k7q'), 'ZP4K7Q');
  assert.equal(cleanCode(' ZP4 K7Q '), 'ZP4K7Q');
  assert.equal(cleanCode('ZP4K7'), null);
  assert.equal(cleanCode('ZP4K7QX'), null);
  assert.equal(cleanCode(''), null);
});
