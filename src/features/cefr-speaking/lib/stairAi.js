// Stair speaking steps with the real AI (decided 2026-12-14): each answer goes through the same pipeline as
// Practice (lib/answer.js: save → AI transcript → AI marks → 0–75). The step's rules (spec 4.2: average ≥ the
// level pass score and ≥ 2 of the block's new words) then use the AI scores and the words really said.
// Signed out, or AI off on this copy of the site: the clearly labelled sample scores stay (as before).
// Plain functions, checked in stairAi.test.js.

/** The question as the AI pipeline wants it (shared/lib/steps.js shape). item = a SPEAK_SETS item. */
export function aiStepFor(stepN, variant, part, item, n) {
  const text =
    item.kind === 'card'
      ? `${item.title}. ${item.bullets.join(' ')}`
      : item.kind === 'debate'
        ? `${item.prompt} For: ${item.for.join(' ')} Against: ${item.against.join(' ')}`
        : item.prompt;
  return {
    part,
    questionId: `stair-${stepN}-${variant}-${n}`,
    questionText: text,
    prompt: item.kind === 'card' ? item.title : item.prompt,
    label: item.kind === 'card' ? item.title : item.prompt,
    speak: item.speak,
  };
}

const PENDING = new Set(['saving', 'listening', 'scoring']);
const NO_AI = new Set(['signed-out', 'no-ai']);

/**
 * How one answer counts. ai = its state from lib/answer.js (or null), sample = the sample score.
 * → { kind: 'ai' | 'silent' | 'pending' | 'error' | 'sample', score: number | null }
 */
export function answerMark(ai, sample) {
  if (!ai || NO_AI.has(ai.status)) return { kind: 'sample', score: sample };
  if (ai.status === 'done') return { kind: 'ai', score: ai.score ?? 0 };
  if (ai.status === 'silent') return { kind: 'silent', score: 0 };
  if (PENDING.has(ai.status)) return { kind: 'pending', score: null };
  return { kind: 'error', score: null };
}

/**
 * The step so far. marks = answerMark() for each answer.
 * → { mode: 'ai' | 'sample', pending, errors, scores (the counted ones), avg }
 * An answer the AI could not mark (error) is left out of the average; if nothing is left, the step
 * falls back to its sample scores.
 */
export function stepMarking(marks, samples = []) {
  const real = marks.filter((m) => m.kind === 'ai' || m.kind === 'silent');
  const pending = marks.filter((m) => m.kind === 'pending').length;
  const errors = marks.filter((m) => m.kind === 'error').length;
  const useSample = marks.every((m) => m.kind === 'sample') || (real.length === 0 && pending === 0);
  const scores = useSample ? marks.map((m, i) => (m.kind === 'sample' ? m.score : samples[i] ?? 0)) : real.map((m) => m.score);
  const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
  return { mode: useSample ? 'sample' : 'ai', pending, errors, scores, avg };
}

const norm = (s) =>
  String(s || '')
    .toLowerCase()
    .replace(/[’]/g, "'")
    .replace(/[^a-z' ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

// Common irregular verbs, so "got used to" counts for "get used to".
const IRREGULAR = {
  get: ['got', 'gotten'], go: ['went', 'gone'], make: ['made'], take: ['took', 'taken'], run: ['ran'], feel: ['felt'],
  have: ['had'], come: ['came'], give: ['gave', 'given'], keep: ['kept'], find: ['found'], bring: ['brought'],
  catch: ['caught'], leave: ['left'], set: ['set'], put: ['put'], break: ['broke', 'broken'], fall: ['fell', 'fallen'],
  pay: ['paid'], think: ['thought'], see: ['saw', 'seen'], say: ['said'], tell: ['told'], spend: ['spent'], lose: ['lost'],
};

/**
 * The block's new words found in what was said. A word counts with its usual endings
 * (commute → commutes, commuting, commuted; run → running); a phrase counts when all its words are there in order.
 * words = [{ id, text }] → the ids found.
 */
export function wordsUsedIn(transcripts, words) {
  const said = ` ${norm(transcripts.join(' '))} `;
  return words
    .filter((w) => {
      const parts = norm(w.text).split(' ').filter(Boolean);
      if (!parts.length) return false;
      const stem = (p) => (p.length > 4 && p.endsWith('e') ? p.slice(0, -1) : p);
      const form = (p) => {
        const base = `${stem(p).replace(/'/g, "'?")}[a-z]{0,4}`;
        return IRREGULAR[p] ? `(?:${base}|${IRREGULAR[p].join('|')})` : base;
      };
      const re = new RegExp(`\\b${parts.map(form).join(' (?:[a-z]+ )?')}\\b`);
      return re.test(said);
    })
    .map((w) => w.id);
}
