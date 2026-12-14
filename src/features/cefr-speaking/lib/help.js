// "Step not passed yet" (spec S19, 4.4): the quick fixes for each step type, which one the coach
// suggests (the biggest gap), and the warm-up rule. Plain functions, checked in help.test.js.

/** After this many hard tries in a row the coach adds a warm-up before the step (spec 4.4). */
export const WARMUP_AFTER = 3;

/** The 3 quick fixes of a step type. Each opens /step/:id/help/:fix, then the student tries again. */
export const FIXES = {
  speak: [
    {
      id: 'model',
      title: 'Listen to a model answer',
      mins: 1,
      colour: '#7CC3EA',
      icon: 'headphones',
      what: 'Hear a {level} answer to this step’s question. The new words are marked as you read along.',
      cta: 'Listen, then try again',
    },
    {
      id: 'drill',
      title: 'Drill your biggest slip',
      mins: 2,
      colour: '#FF8A80',
      icon: 'check',
      what: 'Short answers lose points. Practise “because… for example…” in 4 short tries.',
      cta: 'Drill, then try again',
    },
    {
      id: 'words',
      title: 'Review the {n} new words',
      mins: 2,
      colour: '#B9B0FF',
      icon: 'book',
      what: 'Quick cards for this block’s words, then say each one in a sentence.',
      cta: 'Review, then try again',
    },
  ],
  words: [
    {
      id: 'missed',
      title: 'Say the missed words again',
      mins: 1,
      colour: '#FF8A80',
      icon: 'mic',
      what: 'Only the words you did not say yet. Hear each one slowly, then say it.',
      cta: 'Practise, then try again',
    },
    {
      id: 'cards',
      title: 'Go through all {n} cards',
      mins: 2,
      colour: '#B9B0FF',
      icon: 'book',
      what: 'Read each meaning and example once more before the quiz.',
      cta: 'Review, then try again',
    },
  ],
};

export const fixesFor = (type) => FIXES[type] || [];

/** How far a result is from its target, 0 (made it) … 1 (nothing). */
export function gap(r) {
  if (r.ok || !r.req.target) return 0;
  return Math.max(0, Math.min(1, (r.req.target - r.got) / r.req.target));
}

const find = (results, kind) => results.find((r) => r.req.kind === kind);

/**
 * The fix the coach marks "Best for you": the one for the biggest gap (spec 4.4).
 * speak: score far below → model answer; score just below → drill the slip; only the words → words.
 * words: a word not said → say the missed words; else (quiz) → the cards.
 */
export function bestFix(type, results) {
  if (type === 'speak') {
    const avg = find(results, 'avgScore');
    const words = find(results, 'useWords');
    if (avg && !avg.ok) return gap(avg) >= 0.1 ? 'model' : 'drill';
    if (words && !words.ok) return 'words';
    return 'model';
  }
  if (type === 'words') {
    const said = find(results, 'matchPct');
    return said && !said.ok ? 'missed' : 'cards';
  }
  return fixesFor(type)[0]?.id || null;
}

/** Score points still missing on the main rule (0 if that rule was met). */
export function pointsToGo(results) {
  const main = find(results, 'avgScore') || find(results, 'quizCorrect');
  return main && !main.ok ? Math.max(1, Math.round(main.req.target - main.got)) : 0;
}

/**
 * The saved progress of one step after an attempt (spec 4.4):
 * tries counts every try; fails counts hard tries in a row; the 3rd one in a row opens a warm-up.
 */
export function afterAttempt(prev = {}, { passed, stars, last }) {
  const tries = (prev.tries || 0) + 1;
  if (passed || prev.passed) {
    return { passed: true, stars: Math.max(prev.stars || 0, stars), tries, fails: 0, warmup: prev.warmup === 'open' ? 'done' : prev.warmup || null, last };
  }
  const fails = (prev.fails || 0) + 1;
  const warmup = fails >= WARMUP_AFTER ? 'open' : prev.warmup || null;
  return { passed: false, stars: 0, tries, fails, warmup, last };
}

/** The warm-up was passed: the step opens again and the count of hard tries starts over. */
export function afterWarmup(prev = {}) {
  return { ...prev, warmup: 'done', fails: 0 };
}
