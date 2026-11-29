// Fix the Mistake: turns the student's Mistake Bank rows into game items.
import { shuffle } from '../../../shared/lib/steps.js';

/** A Mistake Bank row → one error of a game item, if its sentence still contains the mistake. */
function fromBank(m) {
  const sentence = (m.sentence || '').trim();
  if (!sentence || !m.original || !m.suggestion || !sentence.includes(m.original) || sentence.length > 220) return null;
  // Only short word/phrase fixes make a good game question (not "delete this sentence" notes).
  if (m.original.length > 60 || m.suggestion.startsWith('(') || m.suggestion === m.original) return null;
  return { id: m.id, sentence, type: m.type, wrong: m.original, options: [m.suggestion, m.original], explain: m.explain, uz: m.explain_uz };
}

/**
 * Real sentences often have 2+ saved errors. Group them so each sentence appears once per round
 * and any of its errors counts as found. errors[0] is the one shown if the student misses twice.
 */
export function ownItems(rows) {
  const bySentence = new Map();
  for (const e of rows.filter((m) => !m.mastered).map(fromBank).filter(Boolean)) {
    const list = bySentence.get(e.sentence) || [];
    // The same wrong text saved twice (e.g. one text checked twice): keep one.
    if (!list.some((x) => x.wrong === e.wrong)) list.push(e);
    bySentence.set(e.sentence, list);
  }
  return [...bySentence.values()].map((errors) => {
    const list = shuffle(errors);
    return { ...list[0], mine: true, errors: list };
  });
}

/** [start, end] of the wrong text inside its sentence. */
export const spanOf = (sentence, wrong) => {
  const s = sentence.indexOf(wrong);
  return [s, s + wrong.length];
};
