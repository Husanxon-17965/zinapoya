// Word learning (spec S14, S14b): spaced repetition and "Today's 5 words". Plain functions, no React.
// Progress per word: { status: 'learning' | 'known', stage: 1 | 2, dueAt: 'YYYY-MM-DD' }; no entry = new.
// "Still learning" → back tomorrow (stage 1). "I know it" on a word that came back → back once more
// in 3 days (stage 2). "I know it" again (or on a new word) → known. "Still learning" any time → tomorrow.

export const SESSION_SIZE = 5;
export const DAILY_SIZE = 5;

/** Today as YYYY-MM-DD in the student's own time zone. */
export function todayISO(now = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
}

export function addDays(iso, n) {
  const [y, m, d] = iso.split('-').map(Number);
  return todayISO(new Date(y, m - 1, d + n));
}

export const statusOf = (p) => p?.status || 'new';
export const isDue = (p, today) => p?.status === 'learning' && p.dueAt <= today;

/** The student tapped "Still learning". */
export function markStill(prev, today) {
  return { status: 'learning', stage: 1, dueAt: addDays(today, 1) };
}

/** The student tapped "I know it". */
export function markKnow(prev, today) {
  if (prev?.status === 'learning' && prev.stage === 1) return { status: 'learning', stage: 2, dueAt: addDays(today, 3) };
  return { status: 'known' };
}

/** Numbers for a shelf card: total, known, learning, due today. */
export function shelfStats(words, progress, today) {
  let known = 0;
  let learning = 0;
  let due = 0;
  for (const w of words) {
    const p = progress[w.id];
    if (p?.status === 'known') known += 1;
    else if (p?.status === 'learning') {
      learning += 1;
      if (isDue(p, today)) due += 1;
    }
  }
  return { total: words.length, known, learning, due };
}

/**
 * The next words to study on a shelf: the ones due back first (oldest first), then new ones.
 * Words still waiting for their day are left out. Returns up to `size` words.
 */
export function pickSession(words, progress, today, size = SESSION_SIZE) {
  const due = words.filter((w) => isDue(progress[w.id], today)).sort((a, b) => progress[a.id].dueAt.localeCompare(progress[b.id].dueAt));
  const fresh = words.filter((w) => !progress[w.id]);
  return [...due, ...fresh].slice(0, size);
}

/** When every word is known or waiting: a few known words to practise again, changing each day. */
export function pickPractice(words, progress, today, size = SESSION_SIZE) {
  const known = words.filter((w) => progress[w.id]?.status === 'known');
  if (!known.length) return [];
  const start = Number(today.replace(/-/g, '')) % known.length;
  return [...known.slice(start), ...known.slice(0, start)].slice(0, size);
}

/** The day the next waiting word on a shelf comes back (or null). */
export function nextDue(words, progress) {
  const dates = words.map((w) => progress[w.id]).filter((p) => p?.status === 'learning').map((p) => p.dueAt);
  return dates.length ? dates.sort()[0] : null;
}

/**
 * Today's 5 words (daily vocabulary): words due back first, then new words of the current stair
 * block (so the next "Learn words" step feels easy), then new "most tested" words, then any new word.
 */
export function pickDaily({ progress, today, blockWords = [], pool = [] }) {
  const ids = [];
  const take = (list) => {
    for (const w of list) {
      if (ids.length >= DAILY_SIZE) return;
      if (!ids.includes(w.id)) ids.push(w.id);
    }
  };
  take(pool.filter((w) => isDue(progress[w.id], today)));
  take(blockWords.filter((w) => !progress[w.id]));
  take(pool.filter((w) => w.shelf === 'mostTested' && !progress[w.id]));
  take(pool.filter((w) => !progress[w.id]));
  return ids;
}

/** The stored daily set if it is from today, else a new one (not stored yet). */
export function dailyFor(stored, today, pick) {
  if (stored?.date === today && Array.isArray(stored.ids)) return stored;
  return { date: today, ids: pick(), done: [] };
}
