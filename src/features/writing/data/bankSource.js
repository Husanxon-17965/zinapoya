// Where the 120-task writing bank comes from: the Supabase tables writing_tasks / writing_samples
// (supabase/migrations/12_writing_bank.sql + supabase/seed/12_writing_bank_seed.sql).
// Every function returns rows in the database shape:
//   { id, grp, n, title, genre, intro, from_name, input, task11, task12, instruction, points,
//     writing_samples: [{ part, level, body, words }] }
//
// On the local dev server only, if the tables are not there yet, it reads supabase/seed/writing_bank.json
// instead, so pages can be built before the database is updated. The production build never includes that file.
import { api } from '../../../shared/lib/api.js';
import { rowsFromSeed } from './seedRows.js';

let devRows = null;
async function devFallback(e) {
  if (!import.meta.env.DEV || !e?.notSetUp) throw e;
  if (!devRows) {
    const seed = (await import('../../../../supabase/seed/writing_bank.json')).default;
    devRows = rowsFromSeed(seed);
    console.info('[writing] Using supabase/seed/writing_bank.json — run migration 12 and the seed on Supabase.');
  }
  return devRows;
}
const safe = async (call, local) => {
  try {
    return await call();
  } catch (e) {
    return local(await devFallback(e));
  }
};

/** A page of titles: { rows: [{ id, n, title, genre }], total }. */
export const fetchPage = (grp, opts = {}) =>
  safe(
    () => api.writingBank.page(grp, opts),
    (all) => {
      const { q = '', from = 0, to = 19, exclude = [] } = opts;
      const s = q.trim().toLowerCase();
      const list = all.filter((x) => x.grp === grp && (!s || x.title.toLowerCase().includes(s)) && !exclude.includes(x.id));
      return { rows: list.slice(from, to + 1).map(({ id, n, title, genre }) => ({ id, n, title, genre })), total: list.length };
    },
  );

/** { '1': n, '2': n } */
export const fetchCounts = () => safe(() => api.writingBank.counts(), (all) => ({ 1: all.filter((x) => x.grp === '1').length, 2: all.filter((x) => x.grp === '2').length }));

/** Every id in a group. */
export const fetchIds = (grp) => safe(() => api.writingBank.ids(grp), (all) => all.filter((x) => x.grp === grp).map((x) => x.id));

/** One task with its samples, or null. */
export const fetchTask = (id) => safe(() => api.writingBank.task(id), (all) => all.find((x) => x.id === id) || null);
