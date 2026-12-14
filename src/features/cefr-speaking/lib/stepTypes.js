// The stair's other step types (spec 4.2), built 2026-12-15:
//   game      → the block's game in "step mode" (Market Day · City Drive · Debate Tug of War); reach its target
//   listen    → listen and repeat 5 natural sentences (the block's word examples); 4 of 5 at 75%+ match
//   structure → one scoring pattern; build 3 sentences; at least 2 correct (rules, and the AI coach when it is on)
//   fix       → 5 mistakes: the student's own first, then common ones for the block; fix 4 of 5 out loud
//   check     → a short mixed test of the block (real exam questions, AI marks); overall ≥ pass, no part < 30
//   final     → the full mock test; score ≥ the next level's minimum → level up
// Plain functions, checked in stepTypes.test.js.
import { WORD_SETS } from '../data/stepContent.js';
import { FIX_BANK } from '../../games/data/fixBank.js';
import { wordCount } from '../../games/lib/checks.js';
import { words as sayWords } from '../../games/lib/pronounce.js';
import { pastTenseWords } from '../../speaking/lib/metrics.js';
import { PART1_1 } from '../../speaking/data/part1_1.js';
import { PART1_2 } from '../../speaking/data/part1_2.js';
import { PART2 } from '../../speaking/data/part2.js';
import { PART3 } from '../../speaking/data/part3.js';
import { stepsP11, stepsP12, stepsP2, stepsP3 } from '../../../shared/lib/steps.js';

const mix = (list, rand) =>
  list
    .map((x) => ({ x, k: rand() }))
    .sort((a, b) => a.k - b.k)
    .map(({ x }) => x);

// ---- game ----
/** The game of each block (its step 3), and what "reaching the target" means there. */
export const BLOCK_GAMES = [
  { id: 'market', title: 'Market Day', target: 'Earn 15 coins from 6 buyers' },
  { id: 'city', title: 'City Drive', target: 'Drive 1 km without stopping' },
  { id: 'tug', title: 'Debate Tug of War', target: 'Pull the flag to your side' },
];
export const gameFor = (block) => BLOCK_GAMES[block] || BLOCK_GAMES[0];

// ---- listen ----
export const LISTEN = { count: 5, need: 4, match: 0.75, takes: 2 };
/** 5 sentences to repeat: the example sentences of the block's 6 new words (5–16 words long). */
export function listenSentences(block, rand = Math.random) {
  const words = WORD_SETS[block * 8 + 1] || WORD_SETS[1];
  const all = words.map((w) => w.example).filter((x) => x && sayWords(x).length >= 5 && sayWords(x).length <= 16);
  return mix(all, rand).slice(0, LISTEN.count);
}

// ---- structure ----
const after = (text, re) => {
  const m = String(text).toLowerCase().match(re);
  return m ? wordCount(String(text).slice(m.index + m[0].length)) : 0;
};

/**
 * One pattern per block. check(text) → { ok, why } — a rule check (a full sentence that really uses the
 * pattern). The AI coach can then say no with a reason (StructureStep), never yes on its own.
 */
export const STRUCTURES = [
  {
    id: 'because',
    name: 'Because + example',
    pattern: '… because … For example, …',
    example: 'I prefer mornings because my head is clear. For example, I learn new words before breakfast.',
    tip: 'A reason and an example turn a short answer into a full one. Examiners give more for it.',
    prompts: ['Do you prefer mornings or evenings?', 'What do you usually do at the weekend?', 'Do you like cooking at home?'],
    check(text) {
      if (wordCount(text) < 8) return { ok: false, why: 'Too short: give the reason and the example.' };
      if (after(text, /\bbecause\b/) < 3) return { ok: false, why: 'Add a reason with “because …”.' };
      if (!/\b(for example|for instance|such as|like when|e\.g\.)\b/i.test(text)) return { ok: false, why: 'Add an example: “For example, …”.' };
      return { ok: true, why: '' };
    },
  },
  {
    id: 'pastcont',
    name: 'Was …ing when …',
    pattern: 'I was …ing when …',
    example: 'I was walking to the station when it suddenly started to rain.',
    tip: 'A longer action (was walking) cut by a short one (started) makes a story come alive.',
    prompts: ['Tell me about a surprise you had.', 'Describe a time you met someone new.', 'Tell me about a trip that went wrong.'],
    check(text) {
      const t = String(text).toLowerCase();
      if (wordCount(text) < 7) return { ok: false, why: 'Too short: say what was happening, and what happened.' };
      if (!/\b(was|were) [a-z]+ing\b/.test(t)) return { ok: false, why: 'Use “was / were + …ing” for the longer action.' };
      if (!/\bwhen\b/.test(t) && !/\bwhile\b/.test(t)) return { ok: false, why: 'Join the two actions with “when” (or “while”).' };
      const tail = t.slice(t.search(/\b(when|while)\b/));
      if (!pastTenseWords(tail).length) return { ok: false, why: 'After “when”, use the past simple: …when it started to rain.' };
      return { ok: true, why: '' };
    },
  },
  {
    id: 'onehand',
    name: 'On the one hand… on the other hand…',
    pattern: 'On the one hand, … On the other hand, …',
    example: 'On the one hand, online lessons save time. On the other hand, students miss real conversation.',
    tip: 'Both sides before your view: the clearest way to show a balanced Part 3 answer.',
    prompts: ['Should homework be banned?', 'Is it better to live in a city or a village?', 'Should children have phones at school?'],
    check(text) {
      const t = String(text).toLowerCase();
      if (after(t, /\bon the one hand\b/) < 3) return { ok: false, why: 'Start the first side with “On the one hand, …”.' };
      if (after(t, /\bon the other hand\b/) < 3) return { ok: false, why: 'Give the other side with “On the other hand, …”.' };
      return { ok: true, why: '' };
    },
  },
];
export const structureFor = (block) => STRUCTURES[block] || STRUCTURES[0];
export const STRUCTURE = { count: 3, need: 2 };

/** The AI coach's verdict, from its reply "OK" or "NO: reason" (anything else = no verdict). */
export function readVerdict(reply) {
  const s = String(reply || '').trim();
  if (/^ok\b/i.test(s)) return { ok: true, why: '' };
  const m = s.match(/^no\b[\s:,.-]*(.*)$/is);
  return m ? { ok: false, why: m[1].trim().split('\n')[0].slice(0, 160) } : null;
}

// ---- fix ----
export const FIX_STEP = { count: 5, need: 4 };
// Which common mistakes suit each block (Your “the” slips · Your tense slips · Your linking slips).
const BLOCK_SLIPS = [/\b(the|a|an|article|vowel)\b/i, /\b(past|tense|perfect|since|yesterday|didn|went)\b/i, /\b(because|although|despite|however|if|should|plural|people)\b/i];

/** 5 mistakes: the student's own (AI-marked) first, then the block's kind of common ones, then any. */
export function fixStepItems(mistakes = [], block = 0, rand = Math.random) {
  const fits = (m) => wordCount(m.original) >= 3 && wordCount(m.original) <= 16 && wordCount(m.better) <= 16;
  const own = mix(mistakes.filter(fits), rand)
    .slice(0, FIX_STEP.count)
    .map((m) => ({ id: m.key, wrong: m.original, right: m.better, why: m.why, own: true }));
  const re = BLOCK_SLIPS[block] || BLOCK_SLIPS[0];
  const bank = mix(FIX_BANK, rand);
  const ordered = [...bank.filter((f) => re.test(`${f.wrong} ${f.why}`)), ...bank.filter((f) => !re.test(`${f.wrong} ${f.why}`))];
  return [...own, ...ordered].slice(0, FIX_STEP.count);
}

// ---- check (checkpoint) and final ----
const pickOne = (list, rand) => list[Math.floor(rand() * list.length)];

/** The checkpoint test of a block: 2 short Part 1.1 questions and one question of the block's part. */
export function checkpointSteps(block, rand = Math.random) {
  const p11 = stepsP11(mix(PART1_1, rand).slice(0, 2));
  if (block === 0) return [...p11, stepsP12(pickOne(PART1_2, rand))[0]];
  if (block === 1) return [...p11, ...stepsP2(pickOne(PART2, rand))];
  return [...p11, ...stepsP3(pickOne(PART3, rand))];
}

/**
 * The test result from marked answers: [{ part, score }] (score 0–75, or null if not marked).
 * → { overall (average of the part averages), parts: { part: avg }, minPart }
 */
export function testResult(answers) {
  const byPart = {};
  answers.forEach((a) => {
    if (a.score == null) return;
    (byPart[a.part] ||= []).push(a.score);
  });
  const parts = Object.fromEntries(Object.entries(byPart).map(([p, l]) => [p, Math.round(l.reduce((s, n) => s + n, 0) / l.length)]));
  const list = Object.values(parts);
  const overall = list.length ? Math.round(list.reduce((s, n) => s + n, 0) / list.length) : 0;
  return { overall, parts, minPart: list.length ? Math.min(...list) : 0 };
}
