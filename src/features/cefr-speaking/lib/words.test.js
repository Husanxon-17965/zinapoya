import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addDays, dailyFor, isDue, markKnow, markStill, nextDue, pickDaily, pickPractice, pickSession, shelfStats, todayISO } from './words.js';
import { SHELVES, WORDS, WORDS_BY_ID, shelfWords, stairBlockWords } from '../data/wordBank.js';

const D = '2026-12-14';

test('dates: local YYYY-MM-DD, adding days crosses months and years', () => {
  assert.match(todayISO(), /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(addDays(D, 1), '2026-12-15');
  assert.equal(addDays('2026-12-30', 3), '2027-01-02');
  assert.equal(addDays('2027-02-28', 1), '2027-03-01');
});

test('spaced repetition: "still learning" → tomorrow, then 3 days, then known (spec S14b)', () => {
  let p = markStill(undefined, D);
  assert.deepEqual(p, { status: 'learning', stage: 1, dueAt: '2026-12-15' });
  assert.equal(isDue(p, D), false);
  assert.equal(isDue(p, '2026-12-15'), true);
  p = markKnow(p, '2026-12-15');
  assert.deepEqual(p, { status: 'learning', stage: 2, dueAt: '2026-12-18' });
  assert.equal(markStill(p, '2026-12-18').dueAt, '2026-12-19'); // forgot again → tomorrow
  p = markKnow(p, '2026-12-18');
  assert.deepEqual(p, { status: 'known' });
  assert.deepEqual(markKnow(undefined, D), { status: 'known' }); // a new word you already know
});

test('word bank: 7 shelves filled, unique ids, every word complete; stair words are on the shelves', () => {
  assert.equal(new Set(WORDS.map((w) => w.id)).size, WORDS.length);
  for (const sh of SHELVES.filter((s) => s.id !== 'saved')) assert.ok(shelfWords(sh.id).length >= 15, `${sh.id}: ${shelfWords(sh.id).length}`);
  for (const w of WORDS) assert.ok(w.text && w.meaning && w.example && w.parts.length, w.id);
  for (const b of [0, 1, 2]) assert.equal(stairBlockWords(b).length, 6, `block ${b}`);
  const saved = shelfWords('saved', ['commute', 'a brand new phrase']);
  assert.equal(saved[0].id, stairBlockWords(0).find((w) => w.text === 'commute').id);
  assert.equal(saved[1].shelf, 'saved');
});

test('a shelf session: due words first, then new ones, 5 at most; waiting words stay out', () => {
  const words = shelfWords('linking');
  const [a, b, c] = words;
  const progress = {
    [a.id]: { status: 'learning', stage: 1, dueAt: '2026-12-14' },
    [b.id]: { status: 'learning', stage: 1, dueAt: '2026-12-20' }, // not yet
    [c.id]: { status: 'known' },
  };
  const s = pickSession(words, progress, D);
  assert.equal(s.length, 5);
  assert.equal(s[0].id, a.id);
  assert.ok(!s.some((w) => w.id === b.id || w.id === c.id));
  assert.deepEqual(shelfStats(words, progress, D), { total: words.length, known: 1, learning: 2, due: 1 });
  assert.equal(nextDue(words, progress), '2026-12-14');
  assert.deepEqual(pickPractice(words, progress, D).map((w) => w.id), [c.id]);
});

test("today's 5 words: due first, then the current block's new words, then most tested", () => {
  const due = WORDS.find((w) => w.shelf === 'idiom');
  const block = stairBlockWords(1);
  const progress = { [due.id]: { status: 'learning', stage: 1, dueAt: D }, [block[0].id]: { status: 'known' } };
  const ids = pickDaily({ progress, today: D, blockWords: block, pool: WORDS });
  assert.equal(ids.length, 5);
  assert.equal(ids[0], due.id);
  assert.deepEqual(ids.slice(1), block.slice(1, 5).map((w) => w.id));
  assert.ok(ids.every((id) => WORDS_BY_ID.has(id)));
  // The stored set is kept for the day; a new day picks again.
  const stored = { date: D, ids: ['x'], done: [] };
  assert.equal(dailyFor(stored, D, () => ['y']), stored);
  assert.deepEqual(dailyFor(stored, '2026-12-15', () => ['y']).ids, ['y']);
});
