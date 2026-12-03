// One place to look up writing tasks. A "task" is what the editor, the grader and the feedback
// screen all use: { part, id, title, context, input, instruction, points, samples, … }.
//
// Two banks:
//  - the big bank: 60 Part 1 email sets + 60 Part 2 questions, each with a B1–B2 and a C1 sample, in the
//    Supabase tables writing_tasks / writing_samples (filled from the teacher's Markdown by
//    scripts/build-writing-bank.mjs). Lists load titles a page at a time; a task with its samples is
//    fetched only when it is opened, then kept for the rest of the visit.
//  - the first 20 + 20 hand-made tasks (part1Sets.js, part2Prompts.js), which older answers and the
//    Words packs point to.
import { useEffect, useState } from 'react';
import { PART1_SETS } from './part1Sets.js';
import { GENRES, PART2_PROMPTS } from './part2Prompts.js';

// Test content copied from exam books (cefr.zip). Hidden now that the site has its own 120 tasks;
// old answers to those tasks still open (getTask looks them up regardless).
export const BOOK_SETS_VISIBLE = false;

const visible = (list) => (BOOK_SETS_VISIBLE ? list : list.filter((x) => x.source !== 'book'));
export const part1Sets = () => visible(PART1_SETS);
export const part2Prompts = () => visible(PART2_PROMPTS);
export { GENRES };

/* ------------------------------ the big bank ------------------------------ */
// Loaded on demand (bankSource talks to Supabase; the tests never load it).
const source = () => import('./bankSource.js');
const cache = new Map(); // id → database row with writing_samples
const pending = new Map();
export const isBankId = (part, id) => (part === '2' ? /^q\d\d-/ : /^m\d\d-/).test(id || '');

/** Put rows (database shape) into the cache: used by the tests and after a fetch. */
export function primeBank(rows) {
  for (const r of rows) cache.set(r.id, r);
}
/** Fetch one bank task (with its samples) once; later calls are instant. */
export function loadBankTask(id) {
  if (cache.has(id)) return Promise.resolve(cache.get(id));
  if (!pending.has(id)) {
    pending.set(
      id,
      source()
        .then((m) => m.fetchTask(id))
        .then((row) => {
          if (row) cache.set(id, row);
          return row;
        })
        .finally(() => pending.delete(id)),
    );
  }
  return pending.get(id);
}

/** The hand-made tasks of a group ('1' = emails, '2' = posts), titles only. */
export function ownTasks(group) {
  if (group === '1') return part1Sets().map(({ id, title, source: src, emoji }) => ({ id, title, source: src, emoji }));
  return part2Prompts().map(({ id, title, source: src, emoji, genre }) => ({ id, title, source: src, emoji, genre }));
}

const samplesOf = (row, part) => {
  const out = {};
  for (const s of row.writing_samples || []) if (s.part === part) out[s.level] = { text: s.body, words: s.words };
  return out;
};

function fromBank(part, id) {
  const r = cache.get(id);
  if (!r) return null;
  if ((part === '1.1' || part === '1.2') && r.grp === '1') {
    return {
      part,
      id: r.id,
      n: r.n,
      source: 'bank',
      title: r.title,
      context: r.intro,
      from: r.from_name,
      input: r.input,
      instruction: part === '1.1' ? r.task11 : r.task12,
      points: r.points || [],
      samples: samplesOf(r, part),
      sample: null,
      other: part === '1.1' ? '1.2' : '1.1',
    };
  }
  if (part === '2' && r.grp === '2') {
    return {
      part,
      id: r.id,
      n: r.n,
      source: 'bank',
      title: r.title,
      genre: r.genre,
      context: GENRES[r.genre]?.name || '',
      intro: r.intro,
      input: r.input,
      instruction: r.instruction,
      points: [],
      samples: samplesOf(r, '2'),
      sample: null,
    };
  }
  return null;
}

/** The task for one part ('1.1' | '1.2' | '2') of one bank entry, or null (also null while the big bank is still loading). */
export function getTask(part, id) {
  if (isBankId(part, id)) return fromBank(part, id);
  if (part === '1.1' || part === '1.2') {
    const s = PART1_SETS.find((x) => x.id === id);
    if (!s) return null;
    return {
      part,
      id: s.id,
      source: s.source,
      ref: s.ref,
      title: s.title,
      emoji: s.emoji,
      topic: s.topic,
      functions: s.functions,
      context: s.role,
      from: s.from,
      input: s.email,
      instruction: part === '1.1' ? s.task11 : s.task12,
      points: s.points,
      sample: s.samples?.[part] || null,
      sampleNote: s.wordsNote?.[part] || null,
      other: part === '1.1' ? '1.2' : '1.1',
    };
  }
  if (part === '2') {
    const p = PART2_PROMPTS.find((x) => x.id === id);
    if (!p) return null;
    return {
      part,
      id: p.id,
      source: p.source,
      ref: p.ref,
      title: p.title,
      emoji: p.emoji,
      topic: p.topic,
      functions: p.functions,
      genre: p.genre,
      context: GENRES[p.genre]?.name || '',
      input: p.prompt,
      instruction: 'Write 180–200 words.',
      // Part 2 has no action points; the grader checks stance, reasons, examples, paragraphs and a conclusion.
      points: [],
      sample: p.sample || null,
      sampleNote: p.wordsNote || null,
    };
  }
  return null;
}

/**
 * React hook: the task, fetching a bank task first when needed.
 * Returns { task, loading, error } — task is null when it does not exist (or could not load: see error).
 */
export function useTask(part, id) {
  const needsBank = isBankId(part, id) && !cache.has(id);
  const [state, setState] = useState({ loading: needsBank, error: '' });
  useEffect(() => {
    if (!needsBank) return undefined;
    let alive = true;
    setState({ loading: true, error: '' });
    loadBankTask(id)
      .then(() => alive && setState({ loading: false, error: '' }))
      .catch((e) => alive && setState({ loading: false, error: e?.message || 'Could not load the task.' }));
    return () => {
      alive = false;
    };
  }, [needsBank, id]);
  const loading = needsBank && state.loading;
  return { task: loading ? null : getTask(part, id), loading, error: state.error };
}

/** Everything the grading server needs to know about the task (sent with the student's text). */
export const taskForServer = (t) => ({
  part: t.part,
  id: t.id,
  title: t.title,
  context: [t.context, t.intro].filter(Boolean).join(' '),
  input: t.input,
  instruction: t.instruction,
  points: t.points.map((p) => p.text),
  genre: t.genre || null,
});

/** A random task the student has not done yet (or any, if all are done): bank ids + hand-made ones. */
export async function nextTask(part, doneIds = new Set()) {
  const group = part === '2' ? '2' : '1';
  let ids = [];
  try {
    ids = await (await source()).fetchIds(group);
  } catch {
    /* offline or not set up: the hand-made tasks still work */
  }
  const list = [...ids, ...ownTasks(group).map((x) => x.id)];
  const fresh = list.filter((x) => !doneIds.has(x));
  const pool = fresh.length ? fresh : list;
  return pool.length ? { id: pool[Math.floor(Math.random() * pool.length)] } : null;
}
