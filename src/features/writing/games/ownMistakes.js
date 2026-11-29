// Fix the Mistake: turns the student's Mistake Bank rows into game items.
import { shuffle } from '../../../shared/lib/steps.js';

const WORD = /[\p{L}\p{N}']/u;

/**
 * Where `wrong` stands in `sentence` as WHOLE words: "i" must not match the "i" inside "Hi".
 * Returns [start, end], or null when it is not there as whole words.
 */
export function findWords(sentence, wrong) {
  if (!sentence || !wrong) return null;
  for (let i = sentence.indexOf(wrong); i !== -1; i = sentence.indexOf(wrong, i + 1)) {
    const end = i + wrong.length;
    const okStart = !WORD.test(wrong[0]) || i === 0 || !WORD.test(sentence[i - 1]);
    const okEnd = !WORD.test(wrong[wrong.length - 1]) || end === sentence.length || !WORD.test(sentence[end]);
    if (okStart && okEnd) return [i, end];
  }
  return null;
}

/** A Mistake Bank row → one error of a game item, if its sentence really contains the mistake. */
function fromBank(m) {
  const sentence = (m.sentence || '').trim();
  if (!sentence || !m.original || !m.suggestion || !findWords(sentence, m.original) || sentence.length > 220) return null;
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

/** [start, end] of the wrong text inside its sentence (whole words; our own sentences always have it). */
export const spanOf = (sentence, wrong) => findWords(sentence, wrong) || [-1, -1];

/**
 * The part [from, to) of `sentence` with the fixes made so far written in:
 * fixes = [{ start, end, text }], each inside or outside the part (never half in).
 */
export function withFixes(sentence, from, to, fixes) {
  let out = '';
  let at = from;
  for (const f of [...fixes].sort((a, b) => a.start - b.start)) {
    if (f.start < from || f.end > to) continue;
    out += sentence.slice(at, f.start) + f.text;
    at = f.end;
  }
  return out + sentence.slice(at, to);
}

/** The sentence with the fix shown in brackets, e.g. "[i → I] think…", at the right place. */
export function showFix(sentence, wrong, right) {
  const [s, e] = spanOf(sentence, wrong);
  return s < 0 ? sentence : `${sentence.slice(0, s)}[${wrong} → ${right}]${sentence.slice(e)}`;
}
