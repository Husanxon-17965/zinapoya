// Content checks for the writing word packs, phrase bank and linker ladder.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { WRITING_PACKS, LINKER_LADDER, LINKER_JOBS, LEVELS, REGISTERS } from './data.js';
import { PHRASE_BANK, SECTIONS, phraseCore } from './phrases.js';
import { STRUCTURES, STRUCTURE_GROUPS, plain } from './structures.js';
import { PHRASAL_VERBS, PV_LEVELS } from './phrasalVerbs.js';
import { IDIOMS, IDIOM_TOPICS } from './idioms.js';
import { getTask } from '../data/index.js';

const words = WRITING_PACKS.flatMap((p) => p.words);
// "disappointed (with)" → disappointed; "look forward to" → look forward to
const bare = (w) => w.replace(/\(.*?\)/g, '').trim().toLowerCase();
// Every word of the term must appear in the example, allowing endings (look → looking, cancel → cancelled).
const inExample = (term, example) =>
  bare(term)
    .split(/\s+/)
    .every((part) => example.toLowerCase().includes(part.length > 4 ? part.slice(0, part.length - 1) : part));

test('size: 8 topic packs of 18–22 words (160 words)', () => {
  assert.equal(WRITING_PACKS.length, 8);
  for (const p of WRITING_PACKS) assert.ok(p.words.length >= 18 && p.words.length <= 22, `${p.id}: ${p.words.length}`);
  assert.equal(new Set(WRITING_PACKS.map((p) => p.id)).size, WRITING_PACKS.length);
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
  const uz = [...words.map((w) => w.uz), ...PHRASE_BANK.map((g) => g.uz), ...LINKER_LADDER.map((l) => l.uz), ...STRUCTURES.map((x) => x.uz), ...STRUCTURE_GROUPS.map((g) => g.uz), ...SECTIONS.map((x) => x.uz)];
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
    assert.ok(SECTIONS.some((x) => x.id === g.section), `${g.id}: section ${g.section}`);
    assert.ok(g.items.length >= 3, g.id);
    for (const x of g.items) {
      assert.ok(REGISTERS.includes(x.register), `${x.text}: ${x.register}`);
      assert.ok(LEVELS.includes(x.level), `${x.text}: ${x.level}`);
      assert.ok(x.example.toLowerCase().includes(phraseCore(x.text).toLowerCase()), `example does not use "${x.text}": ${x.example}`);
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

test('structures: every one has a pattern, use (EN + UZ), bold examples, a real mistake and a fair check', () => {
  assert.ok(STRUCTURES.length >= 20);
  assert.equal(new Set(STRUCTURES.map((x) => x.id)).size, STRUCTURES.length);
  for (const x of STRUCTURES) {
    assert.ok(STRUCTURE_GROUPS.some((g) => g.id === x.group), `${x.id}: group`);
    assert.ok(LEVELS.includes(x.level), `${x.id}: level`);
    assert.ok(x.pattern && x.use && x.uz, x.id);
    assert.ok(x.examples.length >= 2, `${x.id}: examples`);
    for (const e of x.examples) {
      assert.ok(/\*\*[^*]+\*\*/.test(e.text), `${x.id}: no **bold** in ${e.text}`);
      assert.equal((e.text.match(/\*\*/g) || []).length % 2, 0, `${x.id}: unbalanced ** in ${e.text}`);
      assert.ok(REGISTERS.includes(e.register), `${x.id}: register`);
    }
    assert.notEqual(x.mistake.wrong, x.mistake.right, x.id);
    const q = x.quiz;
    assert.ok(q.question.includes('___'), `${x.id}: no blank`);
    assert.equal(q.options.length, 3, `${x.id}: options`);
    assert.equal(new Set(q.options).size, 3, `${x.id}: same option twice`);
    assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 3, `${x.id}: answer`);
  }
  // Examples read cleanly once the ** markers are removed.
  for (const x of STRUCTURES) for (const e of x.examples) assert.ok(!plain(e.text).includes('*'), x.id);
  for (const g of STRUCTURE_GROUPS) assert.ok(STRUCTURES.some((x) => x.group === g.id), `empty group ${g.id}`);
});

test('phrasal verbs: every PV has verb, meaning, Uzbek, example, mistake; levels cover B1–C1', () => {
  assert.ok(PHRASAL_VERBS.length >= 25);
  const levels = new Set(PV_LEVELS.map((l) => l.level));
  for (const p of PHRASAL_VERBS) {
    assert.ok(levels.has(p.level), p.verb + ': level');
    assert.ok(p.verb && p.meaning && p.uz && p.example, p.verb);
    assert.notEqual(p.mistake.wrong, p.mistake.right, p.verb + ': mistake');
    assert.ok(['formal', 'neutral', 'informal'].includes(p.register), p.verb + ': register');
    assert.equal(typeof p.separable, 'boolean', p.verb + ': separable');
  }
  for (const l of PV_LEVELS) assert.ok(PHRASAL_VERBS.some((p) => p.level === l.level), 'empty level ' + l.level);
  const names = PHRASAL_VERBS.map((p) => p.verb);
  assert.equal(new Set(names).size, names.length, 'duplicate phrasal verb');
});

test('idioms: every idiom has text, meaning, Uzbek, example; topics are valid', () => {
  assert.ok(IDIOMS.length >= 30);
  const topics = new Set(IDIOM_TOPICS.map((t) => t.id));
  for (const i of IDIOMS) {
    assert.ok(topics.has(i.topic), i.idiom + ': topic');
    assert.ok(i.idiom && i.meaning && i.uz && i.example, i.idiom);
    assert.ok(['B1', 'B2', 'C1'].includes(i.level), i.idiom + ': level');
    assert.ok(['formal', 'neutral', 'informal'].includes(i.register), i.idiom + ': register');
  }
  for (const t of IDIOM_TOPICS) assert.ok(IDIOMS.some((i) => i.topic === t.id), 'empty topic ' + t.id);
  const names = IDIOMS.map((i) => i.idiom);
  assert.equal(new Set(names).size, names.length, 'duplicate idiom');
});
