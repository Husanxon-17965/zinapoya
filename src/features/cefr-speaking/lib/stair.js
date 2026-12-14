// The stair and step model (spec section 4).
// A stair = moving up one level (B1 → B2) = 24 steps in 3 blocks of 8. A step = one 2–6 minute activity.
// Plain functions, no React: the pages use them through lib/store.js, and stair.test.js checks them.
import { levelMin, passScore } from './levels.js';

/**
 * The 8 step types (spec 4.2). `colour` fills the tiles (dark ink on top, both modes);
 * `textVar` is the CSS colour for the type's name written as text (readable in both modes).
 * Requirement labels use {n} for the target, so the numbers always match the rule.
 */
export const STEP_TYPES = {
  words: {
    name: 'Learn words',
    colour: '#B9B0FF',
    textVar: 'var(--violet)',
    icon: 'book',
    minutes: 4,
    short: 'Learn 6 topic words, then say each one.',
    what: 'Meet 6 topic words: hear them, see them in a sentence, then say each one.',
    help: 'We show the words you missed, play them slowly, and you try only those again.',
    cta: 'Learn 6 words',
  },
  speak: {
    name: 'Exam questions',
    colour: '#FF9F90',
    textVar: 'var(--coral)',
    icon: 'mic',
    minutes: 4,
    short: 'Answer 3 real exam questions with the real timer.',
    what: 'Three real exam questions with the real timer. AI feedback opens under each answer.',
    help: 'You get a model answer to listen to, one 2-minute drill on your biggest mistake, then a retry with hints on.',
    cta: 'Start questions',
  },
  game: {
    name: 'Game',
    colour: '#5EEAD4',
    textVar: 'var(--accent-text)',
    icon: 'game',
    minutes: 2,
    short: 'Play a short real-moment game on this topic.',
    what: 'A real-moment game (penalty shootout, city drive, harbour race) built on this block’s topic.',
    help: 'Play the practice round against the bot first: same game, slower timer.',
    cta: 'Play the game',
  },
  listen: {
    name: 'Listen and repeat',
    colour: '#7CC3EA',
    textVar: 'var(--blue)',
    icon: 'headphones',
    minutes: 3,
    short: 'Hear 5 natural sentences and copy them.',
    what: 'Hear 5 natural sentences from a C1 speaker and copy the rhythm and sounds.',
    help: 'Play at 0.75 speed and see which sounds were unclear, then repeat only those.',
    cta: 'Start listening',
  },
  structure: {
    name: 'Structure',
    colour: '#FFC928',
    textVar: 'var(--amber)',
    icon: 'lines',
    minutes: 3,
    short: 'Learn one pattern that lifts your score.',
    what: 'One pattern that scores, explained in plain words, e.g. “whereas” for comparing.',
    help: 'See 3 more examples at your level and fill in the gaps before you try again.',
    cta: 'Learn the pattern',
  },
  fix: {
    name: 'Fix my mistakes',
    colour: '#FF8A80',
    textVar: 'var(--red)',
    icon: 'check',
    minutes: 2,
    short: 'Your own past mistakes come back. Say them right.',
    what: 'Your own mistakes from earlier answers come back. Say the right version.',
    help: 'The coach explains each rule in one line with an example from your answer.',
    cta: 'Fix 5 mistakes',
  },
  check: {
    name: 'Checkpoint',
    colour: '#F7B538',
    textVar: 'var(--amber)',
    icon: 'flag',
    minutes: 6,
    short: 'A short mixed test of this block.',
    what: 'A short mixed test of this block: one question from each part.',
    help: 'We open 2 short review steps on your weakest part. Pass them and try the checkpoint again.',
    cta: 'Start checkpoint',
  },
  final: {
    name: 'Stair test',
    colour: '#18B888',
    textVar: 'var(--accent-text)',
    icon: 'stair',
    minutes: 15,
    short: 'A full mock test. Pass it to move up a level.',
    what: 'A full mock test. Score {n}+ and you step up to {level}.',
    help: 'Your report shows the 3 steps to repeat. The stair test opens again after you pass them.',
    cta: 'Take the stair test',
  },
};

/** The order of the 8 steps in every block (spec 4.2). Block 3 ends with the stair test, not a checkpoint. */
export const BLOCK_ORDER = ['words', 'speak', 'game', 'listen', 'structure', 'speak', 'fix', 'check'];
export const STEPS_PER_BLOCK = 8;
export const LEGEND_ORDER = ['words', 'speak', 'game', 'listen', 'structure', 'fix', 'check', 'final'];

/** The rules to pass a step of this type on a stair from → to (spec 4.2). Returns Requirement[] (spec 5). */
export function requirementsFor(type, from, to) {
  const pass = passScore(from);
  switch (type) {
    case 'words':
      return [
        { kind: 'quizCorrect', target: 5, label: 'Get {n} of 6 right in the quick quiz' },
        { kind: 'matchPct', target: 75, label: 'Say every word clearly ({n}%+ match)' },
      ];
    case 'speak':
      return [
        { kind: 'avgScore', target: pass, label: 'Score {n}+ on average' },
        { kind: 'useWords', target: 2, label: 'Use at least {n} of this block’s new words' },
      ];
    case 'game':
      return [
        // Only full-sentence answers move the games on, so reaching the target covers both rules of spec 4.2.
        { kind: 'gameTarget', target: 1, label: 'Reach the game’s target (only full sentences count)' },
      ];
    case 'listen':
      return [{ kind: 'quizCorrect', target: 4, label: '{n} of 5 sentences at 75%+ match' }];
    case 'structure':
      return [
        { kind: 'quizCorrect', target: 3, label: 'Build {n} sentences with the pattern' },
        { kind: 'aiCorrect', target: 2, label: 'AI marks at least {n} of 3 correct' },
      ];
    case 'fix':
      return [{ kind: 'quizCorrect', target: 4, label: 'Correct {n} of your 5 mistakes out loud' }];
    case 'check':
      return [
        { kind: 'avgScore', target: pass, label: 'Score {n}+ overall' },
        { kind: 'partMin', target: 30, label: 'No part below {n}' },
      ];
    case 'final':
      return [{ kind: 'avgScore', target: levelMin(to) ?? pass, label: 'Score {n} or more out of 75' }];
    default:
      return [];
  }
}

/**
 * Build a Stair (spec 5) from block definitions and the student's progress.
 * blocks:   [{ id, title, partFocus, titles: [8], parts: [8] }]
 * progress: { [stepNumber]: { passed: bool, stars: 0–3, tries: number } }
 * Steps unlock in order: the first step not passed is 'now', everything after it is 'locked' (spec 4.4).
 */
export function buildStair({ from, to, blocks, progress = {} }) {
  let n = 0;
  let nowFound = false;
  const builtBlocks = blocks.map((b, bi) => {
    const steps = BLOCK_ORDER.map((t0, i) => {
      n += 1;
      const type = bi === blocks.length - 1 && i === STEPS_PER_BLOCK - 1 ? 'final' : t0;
      const p = progress[n] || {};
      let state;
      if (p.passed) state = 'done';
      else if (!nowFound) {
        state = 'now';
        nowFound = true;
      } else state = 'locked';
      return {
        id: String(n),
        n,
        type,
        title: b.titles?.[i] || STEP_TYPES[type].name,
        part: b.parts?.[i] || undefined,
        minutes: STEP_TYPES[type].minutes,
        requirements: requirementsFor(type, from, to),
        state,
        stars: p.passed ? Math.max(1, Math.min(3, p.stars || 1)) : 0,
        tries: p.tries || 0,
        fails: p.passed ? 0 : p.fails || 0, // hard tries in a row (spec 4.4)
        // a warm-up must be done before this step (only word and speaking steps have one, spec 4.4)
        warmup: !p.passed && p.warmup === 'open' && (type === 'speak' || type === 'words'),
        last: p.last || null, // the latest attempt, for the help page after a reload
        block: bi,
      };
    });
    return { id: b.id, title: b.title, partFocus: b.partFocus, steps };
  });
  return { id: `${from}-${to}`, from, to, blocks: builtBlocks };
}

export const allSteps = (stair) => stair.blocks.flatMap((b) => b.steps);

/** The numbers the screens show: passed, total, stars, the current step, what comes after it. */
export function stairSummary(stair) {
  const steps = allSteps(stair);
  const passed = steps.filter((s) => s.state === 'done').length;
  const current = steps.find((s) => s.state === 'now') || null;
  return {
    total: steps.length,
    passed,
    stars: steps.reduce((sum, s) => sum + s.stars, 0),
    maxStars: steps.length * 3,
    current,
    upNext: current ? steps.slice(current.n, current.n + 3) : [],
  };
}

/** A block's label: "Done ✓" · "You are here" · "Opens after block N" (spec S18). */
export function blockStatus(block, index) {
  if (block.steps.every((s) => s.state === 'done')) return { kind: 'done', label: 'Done ✓' };
  if (block.steps.some((s) => s.state === 'now')) return { kind: 'here', label: 'You are here' };
  return { kind: 'locked', label: 'Opens after block {n}', n: index };
}

/** Pass check and stars for an attempt (spec 5, pseudo-code). */
export function checkAttempt(step, attempt) {
  const passed = attempt.results.every((r) => r.ok);
  const stars = !passed ? 0 : attempt.hintsUsed ? (step.tries > 1 ? 1 : 2) : 3;
  return { passed, stars };
}
