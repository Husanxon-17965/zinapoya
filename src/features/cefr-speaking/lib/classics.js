// Rules of the classic games in their new look (the old pages: features/games/pages). Scores stay on the old
// scale and are saved under the old game names, so personal bests and League points carry on.
// Plain functions, checked in classics.test.js.
import { isDifference, wordCount, wordList } from '../../games/lib/checks.js';
import { countWords, pastTenseWords, phrasesUsed } from '../../speaking/lib/metrics.js';
import { DEBATE_LINKERS } from '../../words/data/phrases.js';
import { VOCAB } from '../../words/data/vocab.js';
import { FIX_BANK } from '../../games/data/fixBank.js';
import { words as sayWords } from '../../games/lib/pronounce.js';

// ---- Rapid fire: 10 real Part 1.1 questions, 10 seconds each ----
export const RAPID = { rounds: 10, seconds: 10, full: 4, streakAt: 3 };

/**
 * One rapid answer. Full (4+ words) = 15 + 1 per second left (up to 10); short = 10; nothing = 0.
 * 3 full answers in a row and more: points ×2. Returns { points, full, streak, onFire }.
 */
export function rapidPoints(text, secondsLeft, streak = 0) {
  const n = wordCount(text);
  if (n >= RAPID.full) {
    const s = streak + 1;
    const base = 15 + Math.max(0, Math.min(10, Math.round(secondsLeft)));
    const onFire = s >= RAPID.streakAt;
    return { points: onFire ? base * 2 : base, full: true, streak: s, onFire };
  }
  return { points: n > 0 ? 10 : 0, full: false, streak: 0, onFire: false };
}

/** Stars by full answers (as before): 9+ ★★★, 6+ ★★, 3+ ★. */
export const rapidStars = (full) => (full >= 9 ? 3 : full >= 6 ? 2 : full >= 3 ? 1 : 0);

// ---- Picture detective: 5 differences between two real Part 1.2 pictures, 120 seconds ----
export const DETECTIVE = { goal: 5, seconds: 120, points: 60 };

/** Clue cards: what a difference can be about. */
export const CLUES = [
  ['people', 'People', /\b(man|men|woman|women|people|person|child|children|kid|kids|boy|girl|family|friends?|student|teacher|they|he|she|old|young)\b/i],
  ['place', 'Place', /\b(city|town|park|home|house|room|office|street|beach|sea|mountain|country|outside|inside|indoor|outdoor|shop|market|school|kitchen|restaurant|station|airport)\b/i],
  ['action', 'Action', /\b\w+ing\b/i],
  ['weather', 'Weather and time', /\b(sun|sunny|rain|raining|cold|hot|warm|winter|summer|day|night|morning|evening|light|dark)\b/i],
  ['feeling', 'Feelings', /\b(happy|sad|tired|bored|excited|relaxed|busy|calm|stressed|angry|smil\w*|enjoy\w*|fun)\b/i],
];

/** Which clue cards a difference covers. */
export const cluesIn = (text) => CLUES.filter(([, , re]) => re.test(text)).map(([id]) => id);

/** Two sentences are the same difference if they share most of their words. */
export function sameDifference(a, b) {
  const x = new Set(wordList(a));
  const y = wordList(b);
  return y.filter((w) => x.has(w)).length / Math.max(y.length, x.size) > 0.7;
}

/** A new sentence: 'found' (a real, new difference) · 'again' (said before) · 'not' (not a full comparison). */
export function judgeDifference(text, found) {
  if (!isDifference(text)) return 'not';
  return found.some((d) => sameDifference(d, text)) ? 'again' : 'found';
}

/** Stars by differences (as before): 5 ★★★, 3+ ★★, 1+ ★. */
export const detectiveStars = (n) => (n >= 5 ? 3 : n >= 3 ? 2 : n >= 1 ? 1 : 0);

// ---- Story builder: plan a Part 2 story on a story map, then tell it (2 minutes) ----
export const STORY = { seconds: 120, minNotes: 4 };
/** The story map: [key, label, example note]. Notes are key words in English. */
export const STORY_MAP = [
  ['when', 'When?', 'two years ago, in summer'],
  ['where', 'Where?', 'at my school in Tashkent'],
  ['who', 'Who was there?', 'my best friend, my teacher'],
  ['what', 'What happened?', 'I had to give a speech'],
  ['feel', 'How did you feel?', 'nervous at first, then proud'],
  ['lesson', 'What did you learn?', 'practice makes it easier'],
];

/** Which story-map notes the story used (a note counts when one of its words of 4+ letters is said). */
export function planUsed(plan, text) {
  const said = new Set(wordList(text));
  return STORY_MAP.map(([k]) => k).filter((k) => {
    const words = wordList(plan[k] || '').filter((w) => w.length >= 4);
    return words.length > 0 && words.some((w) => said.has(w));
  });
}

/** Story score (as before): 50 per past-tense verb + 1 per word (up to 250). Stars: 10 / 6 / 3 verbs. */
export function storyScore(text) {
  const verbs = pastTenseWords(text || '');
  const words = countWords(text || '');
  return { verbs, words, score: verbs.length * 50 + Math.min(words, 250), stars: verbs.length >= 10 ? 3 : verbs.length >= 6 ? 2 : verbs.length >= 3 ? 1 : 0 };
}

// ---- Debate arena: sort the arguments, a coin picks your side, defend it (30 s plan, 60 s talk) ----
export const DEBATE = { prep: 30, seconds: 60, linkers: DEBATE_LINKERS };

/** The sorting cards of a Part 3 topic, in a mixed order (r = random numbers 0–1, one per card). */
export function debateCards(topic, rand = Math.random) {
  return [...topic.for.map((t) => ({ t, side: 'for' })), ...topic.against.map((t) => ({ t, side: 'against' }))]
    .map((c) => ({ c, k: rand() }))
    .sort((a, b) => a.k - b.k)
    .map(({ c }) => c);
}

/** Debate score (as before): 50 per card sorted right + 100 per linking phrase + 1 per word (up to 150). Stars: 6 / 4 / 2 linkers. */
export function debateScore(correct, text) {
  const used = phrasesUsed(text || '', DEBATE_LINKERS);
  const words = countWords(text || '');
  return { used, words, score: correct * 50 + used.length * 100 + Math.min(words, 150), stars: used.length >= 6 ? 3 : used.length >= 4 ? 2 : used.length >= 2 ? 1 : 0 };
}

// ---- Shadowing studio: hear a sentence, say it the same way (6 sentences, 2 takes each) ----
export const SHADOW = { round: 6, takes: 2, great: 0.85 };

/** 6 example sentences (5–13 words) from a topic of the word bank, or from all of them ('mix'). */
export function shadowRound(topicId = 'mix', rand = Math.random) {
  const pool = topicId === 'mix' ? VOCAB.flatMap((tp) => tp.words) : (VOCAB.find((tp) => tp.id === topicId) || VOCAB[0]).words;
  return pool
    .map((w) => w.example)
    .filter((x) => sayWords(x).length >= 5 && sayWords(x).length <= 13)
    .map((x) => ({ x, k: rand() }))
    .sort((a, b) => a.k - b.k)
    .slice(0, SHADOW.round)
    .map(({ x }) => x);
}

/** Score as before: the average match (0–100) × 3. Stars: 85 / 65 / 40 %. */
export function shadowScore(matches) {
  const avg = Math.round((matches.reduce((s, n) => s + n, 0) / Math.max(1, matches.length)) * 100);
  return { avg, score: avg * 3, stars: avg >= 85 ? 3 : avg >= 65 ? 2 : avg >= 40 ? 1 : 0 };
}

// ---- Fix the sentence: hear a sentence with one mistake, say it right (10 sentences, 2 tries) ----
export const FIX = { round: 10, own: 4, points: 25, helped: 15 };

/** 10 sentences: up to 4 of the student's own AI-marked mistakes, the rest from the bank of common ones. */
export function fixRound(mistakes = [], rand = Math.random) {
  const mix = (list) => list.map((x) => ({ x, k: rand() })).sort((a, b) => a.k - b.k).map(({ x }) => x);
  const fits = (m) => wordCount(m.original) >= 3 && wordCount(m.original) <= 16 && wordCount(m.better) <= 16;
  const own = mix(mistakes.filter(fits))
    .slice(0, FIX.own)
    .map((m) => ({ id: m.key, wrong: m.original, right: m.better, why: m.why, own: true }));
  return mix([...own, ...mix(FIX_BANK).slice(0, FIX.round - own.length)]);
}

/**
 * The repair, word by word: the wrong sentence with the removed words marked 'out', and the right sentence with
 * the new words marked 'in'. [{ w, mark: 'out' | 'in' | '' }] for each.
 */
export function fixDiff(wrong, right) {
  const tally = (s) => wordList(s).reduce((m, w) => m.set(w, (m.get(w) || 0) + 1), new Map());
  const side = (text, other) => {
    const left = tally(other);
    return text.split(/\s+/).filter(Boolean).map((w) => {
      const k = wordList(w)[0];
      if (k && left.get(k)) {
        left.set(k, left.get(k) - 1);
        return { w, changed: false };
      }
      return { w, changed: !!k };
    });
  };
  return {
    wrong: side(wrong, right).map(({ w, changed }) => ({ w, mark: changed ? 'out' : '' })),
    right: side(right, wrong).map(({ w, changed }) => ({ w, mark: changed ? 'in' : '' })),
  };
}

/** Stars as before: 9 / 6 / 3 fixed. */
export const fixStars = (n) => (n >= 9 ? 3 : n >= 6 ? 2 : n >= 3 ? 1 : 0);
