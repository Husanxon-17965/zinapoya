// One run through a step: the answers so far, the chosen mode, the words said. Kept in memory
// while the student moves between the step's screens (intro → question → feedback → result).
// A page reload starts the step again from its intro: nothing half-done is saved.
import { useSyncExternalStore } from 'react';
import { checkAttempt } from './stair.js';
import { afterAttempt, afterWarmup } from './help.js';
import { update } from './store.js';
import { practiseToday } from './reminders.js';
import { todayISO } from './words.js';

/** A step was done or tried today: the streak (and its +5 XP once a day, spec 4.5). */
function withPractice(s) {
  const p = practiseToday(s.user, todayISO());
  // The last 20 practice hours feed "Smart time" for reminders.
  const practiceHours = [...(s.user.practiceHours || []), new Date().getHours()].slice(-20);
  return { ...s, user: { ...s.user, streak: p.streak, lastPracticeDate: p.lastPracticeDate, practiceHours, xpWeek: (s.user.xpWeek || 0) + p.xp } };
}

const runs = new Map(); // stepId → run
const listeners = new Set();
const emit = () => listeners.forEach((cb) => cb());

function blank(stepId) {
  // id: this run's answers are marked by the AI under keys that start with it (lib/answer.js).
  return { stepId, id: `${stepId}-${Date.now()}`, mode: 'exam', variant: 0, answers: [], said: {}, known: {}, quiz: null, result: null };
}

/**
 * Start (or restart) a run, e.g. when the student taps "Start" on the intro.
 * variant = which question set (0 = the first; a retry uses a new set on the same topic, spec 4.4).
 */
export function startRun(stepId, mode = 'exam', variant = 0) {
  const old = runs.get(stepId);
  old?.answers.forEach((a) => a.url && URL.revokeObjectURL(a.url));
  runs.set(stepId, { ...blank(stepId), mode, variant });
  emit();
}

/** Change the run: changeRun(id, r => ({ ...r, said: {...} })). Creates a blank run if needed. */
export function changeRun(stepId, fn) {
  runs.set(stepId, fn(runs.get(stepId) || blank(stepId)));
  emit();
}

export const getRun = (stepId) => runs.get(stepId) || null;

const subscribe = (cb) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};
/** The current run of a step (null if none was started). */
export function useRun(stepId) {
  return useSyncExternalStore(subscribe, () => runs.get(stepId) || null);
}

/** XP for passing (spec 4.5): +10, and +5 more with ★★★. Only the first pass of a step earns it. */
export function xpForPass(stars, firstPass) {
  if (!firstPass) return 0;
  return 10 + (stars === 3 ? 5 : 0);
}

/** Average of numbers, rounded (0 for none). */
export const average = (nums) => (nums.length ? Math.round(nums.reduce((a, b) => a + b, 0) / nums.length) : 0);

/**
 * The step is over: check each requirement, save the result (passed, stars, tries, hard tries in a
 * row, warm-up) and the XP. results: [{ req, got, ok, ...details }]. `extra` is kept with the result
 * for the help page (e.g. the missed words). Returns { passed, stars, xp, results, hintsUsed, warmup }.
 */
export function finishStep(step, { results, hintsUsed, extra = {} }) {
  const tries = step.tries + 1;
  const { passed, stars } = checkAttempt({ ...step, tries }, { results, hintsUsed });
  const firstPass = passed && step.state !== 'done';
  const xp = xpForPass(stars, firstPass);
  const last = { at: new Date().toISOString(), passed, hintsUsed, results, ...extra };
  let saved;
  update((s) => {
    saved = afterAttempt(s.progress[step.n], { passed, stars, last });
    return withPractice({ ...s, progress: { ...s.progress, [step.n]: saved }, user: { ...s.user, xpWeek: (s.user.xpWeek || 0) + xp } });
  });
  const result = { passed, stars, xp, results, hintsUsed, ...extra, warmup: saved.warmup === 'open' };
  changeRun(step.id, (r) => ({ ...r, result }));
  return result;
}

/** The warm-up before a hard step was passed: the step opens again (spec 4.4). */
export function finishWarmup(step) {
  update((s) => withPractice({ ...s, progress: { ...s.progress, [step.n]: afterWarmup(s.progress[step.n]) } }));
}
