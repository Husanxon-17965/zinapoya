// Shared by the Practice hub and All questions: links, best scores and saved questions.
import { useEffect, useMemo, useState } from 'react';
import { api } from '../../../shared/lib/api.js';
import { answerScore } from './results.js';

export const practiceLink = (q) => `/practice/${q.part}/${q.id}`;

// Part 1.2 answers are saved per question (p12-03-q4…); the lists show the whole picture set (p12-03).
export const baseId = (a) => (a.part === '1.2' ? String(a.question_id).replace(/-q[456]$/, '') : a.question_id);

/** { [questionId]: { best, count } } for every question the learner has answered. best = top score out of 75 (official table). */
export function useBest(attempts) {
  return useMemo(() => {
    const m = {};
    for (const a of attempts) {
      const id = baseId(a);
      const cur = m[id] || { best: null, count: 0 };
      cur.count++;
      const score = answerScore(a.scores);
      if (score != null) cur.best = Math.max(cur.best ?? 0, score);
      m[id] = cur;
    }
    return m;
  }, [attempts]);
}

// Saved questions are bookmarks of kind 'question' (text "q:<part>/<id>"), so they follow the learner.
const keyOf = (q) => `q:${q.part}/${q.id}`;
export function useSavedQuestions(enabled) {
  const [rows, setRows] = useState([]);
  useEffect(() => {
    if (!enabled) return;
    api
      .listBookmarks()
      .then((b) => setRows(b.filter((x) => x.kind === 'question')))
      .catch(() => {});
  }, [enabled]);
  const isSaved = (q) => rows.some((r) => r.text === keyOf(q));
  async function toggle(q) {
    const found = rows.find((r) => r.text === keyOf(q));
    if (found) {
      setRows((r) => r.filter((x) => x.id !== found.id));
      await api.removeBookmark(found.id).catch(() => {});
    } else {
      const row = await api.addBookmark({ kind: 'question', ref: q.text.slice(0, 200), text: keyOf(q) }).catch(() => null);
      if (row) setRows((r) => [row, ...r]);
    }
  }
  return { isSaved, toggle, count: rows.length };
}
