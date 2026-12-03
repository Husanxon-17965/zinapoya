import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PARTS, countWords } from '../rules.js';
import { getTask, ownTasks, primeBank } from './index.js';
import { rowsFromSeed } from './seedRows.js';

// The seed made by scripts/build-writing-bank.mjs (the same data goes into Supabase).
const BANK = JSON.parse(readFileSync(new URL('../../../../supabase/seed/writing_bank.json', import.meta.url), 'utf8'));
const SQL = readFileSync(new URL('../../../../supabase/seed/12_writing_bank_seed.sql', import.meta.url), 'utf8');

test('bank: 60 Part 1 emails and 60 Part 2 questions; the SQL seed has every task and sample', () => {
  assert.equal(BANK.part1.length, 60);
  assert.equal(BANK.part2.length, 60);
  for (const t of [...BANK.part1, ...BANK.part2]) assert.ok(SQL.includes(`($zp$${t.id}$zp$, `), t.id);
  const rows = rowsFromSeed(BANK);
  assert.equal(rows.reduce((n, r) => n + r.writing_samples.length, 0), 60 * 4 + 60 * 2);
  const ids = [...BANK.part1, ...BANK.part2].map((x) => x.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('bank: every Part 1 task has an email, both instructions and 2–3 action points', () => {
  for (const t of BANK.part1) {
    assert.ok(t.email.length > 100, t.id);
    assert.match(t.task11, /about 50 words/, t.id);
    assert.match(t.task12, /120–150 words/, t.id);
    assert.ok(t.points.length >= 2 && t.points.length <= 3, `${t.id}: ${t.points.length} points`);
    for (const p of t.points) assert.match(p.text, /^[A-Z].+\.$/, t.id);
  }
});

test('bank: every sample answer (B1–B2 and C1) is there and inside the official length', () => {
  const inRange = (part, text, id) => {
    const n = countWords(text);
    const p = PARTS[part];
    // The file counts the greeting, sign-off and name; our counter leaves the signature out, so allow a little below.
    assert.ok(n >= p.min - 12 && n <= p.max, `${id} ${part}: ${n} words`);
  };
  for (const t of BANK.part1)
    for (const part of ['1.1', '1.2'])
      for (const lvl of ['b', 'c1']) {
        assert.ok(t.samples[part][lvl]?.text, `${t.id} ${part} ${lvl}`);
        inRange(part, t.samples[part][lvl].text, t.id);
      }
  for (const q of BANK.part2)
    for (const lvl of ['b', 'c1']) {
      assert.ok(q.samples[lvl]?.text, `${q.id} ${lvl}`);
      inRange('2', q.samples[lvl].text, q.id);
    }
});

test('getTask builds bank tasks from database rows once they are fetched', () => {
  const id = BANK.part1[0].id;
  assert.equal(getTask('1.2', id), null); // not fetched yet
  primeBank(rowsFromSeed(BANK));
  const t = getTask('1.2', id);
  assert.equal(t.title, BANK.part1[0].title);
  assert.equal(t.points.length, 3);
  assert.ok(t.samples.c1.text);
  const q = getTask('2', BANK.part2[0].id);
  assert.equal(q.genre, 'forum');
  assert.equal(q.points.length, 0);
  assert.equal(getTask('2', id), null); // a Part 1 id is not a Part 2 task
  assert.ok(ownTasks('1').length > 0);
});
