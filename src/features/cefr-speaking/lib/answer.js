// Real answers (decided 2026-12-14: practice and mock test use the real AI). The site's own pipeline:
//   1. save the recording + an attempt row to the account (api.saveAttempt) — it counts on the League
//   2. the AI writes down what was said (speaking/lib/transcriber.js, server mode "transcribe")
//   3. the AI marks it: 4 criteria 0–10 + feedback (api.requestFeedback, server mode "feedback")
//   4. the 0–75 score comes from the official table (speaking/lib/results.js answerScore)
// One entry per answer, kept in memory; screens follow it with useAnswer(key).
import { useMemo, useSyncExternalStore } from 'react';
import { aiEnabled, api } from '../../../shared/lib/api.js';
import { transcriber } from '../../speaking/lib/transcriber.js';
import { answerScore } from '../../speaking/lib/results.js';

/**
 * status: 'saving' → 'listening' (AI transcript) → 'scoring' → 'done'
 *   or 'signed-out' | 'no-ai' (saved, but the AI is off on this site) | 'silent' (no words heard) | 'error'
 */
const answers = new Map();
const listeners = new Set();
let version = 0; // grows on every change (for screens that follow several answers)
const emit = () => {
  version += 1;
  listeners.forEach((cb) => cb());
};
const set = (key, patch) => {
  answers.set(key, { ...answers.get(key), ...patch });
  emit();
};

/**
 * Save and mark one answer. step = a step from shared/lib/steps.js (part, questionId, questionText, speak).
 * rec = what the recorder returned ({ blob, getWav, duration, url, levels }). ctx = { mode, signedIn, addAttempt, patchAttempt }.
 */
export async function submitAnswer(key, step, rec, ctx) {
  set(key, { key, step, status: 'saving', url: rec.url, duration: rec.duration, levels: rec.levels || [], error: '', transcript: '', feedback: null, scores: null, score: null });
  if (!ctx.signedIn) return set(key, { status: 'signed-out' });
  const attempt = {
    part: step.part,
    question_id: step.questionId,
    question_text: step.questionText,
    mode: ctx.mode,
    transcript: '',
    duration_sec: rec.duration,
    target_sec: step.speak,
    word_count: 0,
    wpm: 0,
    filler_count: 0,
  };
  let row;
  try {
    row = await api.saveAttempt(attempt, rec.blob, crypto.randomUUID());
    ctx.addAttempt?.(row);
  } catch (e) {
    return set(key, { status: 'error', error: e.message || 'Could not save this answer.' });
  }
  set(key, { row, id: row.id });
  if (!aiEnabled) return set(key, { status: 'no-ai' });
  if (!rec.blob || rec.duration < 2) return set(key, { status: 'silent' });
  return listenAndMark(key, rec, ctx);
}

async function listenAndMark(key, rec, ctx) {
  const { id } = answers.get(key);
  set(key, { status: 'listening', error: '' });
  transcriber.enqueue(id, { getWav: rec.getWav, blob: rec.blob });
  const res = await transcriber.wait(id, 60000);
  const transcript = (res?.transcript || '').trim();
  if (!transcript) return set(key, { status: res ? 'silent' : 'error', error: res ? '' : transcriber.get(id)?.error || 'The AI could not write down this answer.' });
  set(key, { transcript, status: 'scoring' });
  try {
    const fb = await api.requestFeedback(id, transcript);
    ctx.patchAttempt?.(id, { feedback: fb.feedback, scores: fb.scores, transcript });
    return set(key, { status: 'done', feedback: fb.feedback, scores: fb.scores, score: answerScore(fb.scores) });
  } catch (e) {
    return set(key, { status: 'error', error: e.message || 'The AI could not mark this answer.' });
  }
}

/** Try the AI again after an error (the answer itself is already saved). */
export function retryMarking(key, ctx) {
  const a = answers.get(key);
  if (!a?.id) return undefined;
  return listenAndMark(key, { blob: null, getWav: null }, ctx);
}

export const getAnswer = (key) => answers.get(key) || null;
/** Every answer in memory (handy for checks in the browser). */
export const listAnswers = () => [...answers.values()];
export function forgetAnswers(prefix) {
  for (const [k, a] of answers) {
    if (k.startsWith(prefix)) {
      if (a.url) URL.revokeObjectURL(a.url);
      answers.delete(k);
    }
  }
  emit();
}

const subscribe = (cb) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};
/** React: several answers by key (re-renders as any of them changes). Missing ones are null. */
export function useAnswers(keys) {
  const v = useSyncExternalStore(subscribe, () => version);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => keys.map((k) => answers.get(k) || null), [v, keys.join('|')]);
}

/** React: one answer's state (re-renders as the AI works). */
export function useAnswer(key) {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => (key ? answers.get(key) || null : null),
  );
}

export { toBlock } from './aiFeedback.js';
