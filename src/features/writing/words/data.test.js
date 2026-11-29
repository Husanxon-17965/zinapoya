// Content checks for the writing word packs, phrase bank and linker ladder.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { WRITING_PACKS, PHRASE_BANK, LINKER_LADDER, LINKER_JOBS, LEVELS, REGISTERS } from './data.js';
import { getTask } from '../data/index.js';

const words = WRITING_PACKS.flatMap((p) => p.words);
// "disappointed (with)" → disappointed; "look forward to" → look forward to
const bare = (w) => w.replace(/\(.*?\)/g, '').trim().toLowerCase();
// Every word of the term must appear in the example, allowing endings (look → looking, cancel → cancelled).
const inExample = (term, example) =>
  bare(term)
    .split(/\s+/)
    .every((part) => example.toLowerCase().includes(part.length > 4 ? part.slice(0, part.length - 1) : part));

test('Phase 1 size: 4 topic packs of 12–16 words', () => {
  assert.equal(WRITING_PACKS.length, 4);
  for (const p of WRITING_PACKS) assert.ok(p.words.length >= 12 && p.words.length <= 16, `${p.id}: ${p.words.length}`);
});

test('every word has all fields, a known level and register, and 2–3 collocations', () => {
  for (const w of words) {
    for (const k of ['word', 'pos', 'meaning', 'uz', 'example']) assert.ok(w[k] && w[k].trim(), `${w.word}: ${k}`);
    assert.ok(LEVELS.includes(w.level), `${w.word}: level ${w.level}`);
    assert.ok(REGISTERS.includes(w.register), `${w.word}: register ${w.register}`);
    assert.ok(w.collocations.length >= 2 && w.collocations.length <= 3, `${w.word}: collocations`);
    assert.ok(/[.!?]$/.test(w.example), `${w.word}: example ends with a full stop`);
  }
});

test('every example sentence uses its word', () => {
  for (const w of words) assert.ok(inExample(w.word, w.example), `"${w.word}" not in: ${w.example}`);
});

test('no word appears twice', () => {
  const list = words.map((w) => bare(w.word));
  assert.equal(new Set(list).size, list.length);
});

test('each pack links to real tasks of our own (not book tests)', () => {
  for (const p of WRITING_PACKS) {
    assert.ok(p.tasks.length >= 2, p.id);
    for (const t of p.tasks) {
      const task = getTask(t.part, t.id);
      assert.ok(task, `${p.id}: no task ${t.part}/${t.id}`);
      assert.notEqual(task.source, 'book', `${p.id}: ${t.id} is a book test`);
    }
  }
});

test('Uzbek text uses ‘ for o‘/g‘ (the font has no ʻ)', () => {
  const uz = [...words.map((w) => w.uz), ...PHRASE_BANK.map((g) => g.uz), ...LINKER_LADDER.map((l) => l.uz)];
  for (const s of uz) {
    assert.ok(!/[ʻʼ`]/.test(s), `wrong apostrophe in: ${s}`);
    assert.ok(!/[og]'/i.test(s), `plain ' after o/g in: ${s}`);
  }
});

test('phrase bank: every group has a tip in EN + UZ and well-formed phrases', () => {
  assert.ok(PHRASE_BANK.length >= 10);
  const all = PHRASE_BANK.flatMap((g) => g.items.map((x) => x.text));
  assert.equal(new Set(all).size, all.length, 'no phrase twice');
  for (const g of PHRASE_BANK) {
    assert.ok(g.tip && g.uz && g.job, g.id);
    assert.ok(['1.1', '1.2', '2', 'both'].includes(g.part), g.id);
    assert.ok(g.items.length >= 3, g.id);
    for (const x of g.items) {
      assert.ok(REGISTERS.includes(x.register), `${x.text}: ${x.register}`);
      assert.ok(LEVELS.includes(x.level), `${x.text}: ${x.level}`);
    }
  }
  // Formal openings/closings must not contain contractions.
  for (const g of PHRASE_BANK.filter((x) => x.id.endsWith('-formal'))) for (const x of g.items) assert.ok(!/[’']/.test(x.text), x.text);
});

test('linker ladder: B1 → B2 → C1, known jobs, no linker twice', () => {
  assert.deepEqual(LINKER_LADDER.map((l) => l.level), ['B1', 'B2', 'C1']);
  const all = LINKER_LADDER.flatMap((l) => l.items.map(([x, job]) => (assert.ok(LINKER_JOBS[job], `${x}: ${job}`), x)));
  assert.equal(new Set(all).size, all.length);
});
