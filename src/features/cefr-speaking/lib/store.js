// The stair section's saved state. While we use mock data it lives in this browser only
// (localStorage, inside try/catch so private mode or a full disk never breaks the page).
import { useMemo, useSyncExternalStore } from 'react';
import { MOCK_BLOCKS, MOCK_COUNTS, MOCK_PROGRESS, MOCK_USER } from '../data/mock.js';
import { buildStair, stairSummary } from './stair.js';
import { WORDS, stairBlockWords } from '../data/wordBank.js';
import { dailyFor, markKnow, markStill, pickDaily, todayISO } from './words.js';
import { DEFAULT_REMINDERS } from './reminders.js';
import { nextLevel } from './levels.js';

const KEY = 'zs_state_v1';
const listeners = new Set();

function fresh() {
  // words: { [wordId]: { status, stage, dueAt } } (lib/words.js) · daily: today's 5 words { date, ids, done }
  return { user: { ...MOCK_USER, reminders: { ...DEFAULT_REMINDERS } }, progress: { ...MOCK_PROGRESS }, counts: { ...MOCK_COUNTS }, savedWords: [], words: {}, daily: null, navCollapsed: false };
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved && typeof saved === 'object') {
      const base = fresh();
      return {
        ...base,
        user: { ...base.user, ...saved.user, reminders: { ...DEFAULT_REMINDERS, ...saved.user?.reminders } },
        progress: saved.progress && typeof saved.progress === 'object' ? saved.progress : base.progress,
        savedWords: Array.isArray(saved.savedWords) ? saved.savedWords : [],
        words: saved.words && typeof saved.words === 'object' ? saved.words : {},
        daily: saved.daily && typeof saved.daily === 'object' ? saved.daily : null,
        navCollapsed: !!saved.navCollapsed,
      };
    }
  } catch {
    /* ignore: start from the mock data */
  }
  return fresh();
}

let state = load();

function save() {
  try {
    const { user, progress, savedWords, words, daily, navCollapsed } = state;
    localStorage.setItem(KEY, JSON.stringify({ user, progress, savedWords, words, daily, navCollapsed }));
  } catch {
    /* ignore */
  }
}

/** Change the saved state: update(s => ({ ...s, navCollapsed: true })). */
export function update(fn) {
  state = fn(state);
  save();
  listeners.forEach((cb) => cb());
}

/** Star or un-star a word (feedback "+ save"; the Saved shelf shows them). */
export function toggleSavedWord(text) {
  update((s) => ({ ...s, savedWords: s.savedWords.includes(text) ? s.savedWords.filter((w) => w !== text) : [...s.savedWords, text] }));
}

// ---- Words (spec S14, S14b) ----

/** The current stair block (where the student is now), for today's words. */
function currentBlock(s) {
  const stair = buildStair({ from: s.user.level, to: s.user.goal, blocks: MOCK_BLOCKS, progress: s.progress });
  const now = stair.blocks.flatMap((b) => b.steps).find((x) => x.state === 'now');
  return now ? now.block : stair.blocks.length - 1;
}

/** Today's 5 words: the stored set if it is from today, else a fresh pick (spec S14). */
export function dailyOf(s, today = todayISO()) {
  return dailyFor(s.daily, today, () => pickDaily({ progress: s.words, today, blockWords: stairBlockWords(currentBlock(s)), pool: WORDS }));
}

/**
 * "Still learning" (kind = 'still') or "I know it" (kind = 'know') on one word. Also ticks it off
 * today's 5 words when it is one of them (that set is saved the first time a word is marked).
 */
export function markWord(id, kind, today = todayISO()) {
  update((s) => {
    const p = (kind === 'know' ? markKnow : markStill)(s.words[id], today);
    const daily = dailyOf(s, today);
    const done = daily.ids.includes(id) && !daily.done.includes(id) ? [...daily.done, id] : daily.done;
    return { ...s, words: { ...s.words, [id]: p }, daily: { ...daily, done } };
  });
}

/** Today's words for the menus and Home: { total, done, left, ids }. */
export function useWordsToday() {
  const s = useStore();
  const today = todayISO();
  return useMemo(() => {
    const d = dailyOf(s, today);
    return { ids: d.ids, total: d.ids.length, done: d.done.length, left: Math.max(0, d.ids.length - d.done.length) };
  }, [s, today]);
}

/**
 * The stair test (step 24) was passed: move up a level (spec 4.2 final). The new stair (to → the next level)
 * starts from step 1; the "You" score stays as the stair test set it.
 */
export function levelUp(to) {
  update((s) => ({ ...s, user: { ...s.user, level: to, goal: nextLevel(to) || to, levelUpAt: new Date().toISOString() }, progress: {} }));
}

/** Start again from the mock data (handy while testing). */
export function resetStore() {
  state = fresh();
  save();
  listeners.forEach((cb) => cb());
}

const subscribe = (cb) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};
const snapshot = () => state;

/** The whole saved state; the component draws again when it changes. */
export function useStore() {
  return useSyncExternalStore(subscribe, snapshot, snapshot);
}

/** The student, their current stair (spec 5) and its summary numbers. */
export function useStair() {
  const s = useStore();
  const stair = useMemo(
    () => buildStair({ from: s.user.level, to: s.user.goal, blocks: MOCK_BLOCKS, progress: s.progress }),
    [s.user.level, s.user.goal, s.progress],
  );
  const summary = useMemo(() => stairSummary(stair), [stair]);
  return { ...s, stair, summary };
}
