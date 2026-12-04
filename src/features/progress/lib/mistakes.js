// Collects every sentence the AI corrected into one "mistakes notebook".

export const CATEGORIES = [
  { id: 'tense', emoji: '⏳', name: 'Verb tenses', words: ['tense', 'past', 'present', 'future', 'perfect', 'continuous', 'verb form', 'infinitive', 'gerund', '-ing'] },
  { id: 'agreement', emoji: '🤝', name: 'Subject + verb', words: ['agree', 'agreement', 'singular', 'third person', 'he/she', 'plural verb', 'is/are', 'was/were', 'does', 'has'] },
  { id: 'articles', emoji: '🅰️', name: 'a / an / the', words: ['article', ' a ', ' an ', ' the ', '"a"', '"an"', '"the"'] },
  { id: 'prepositions', emoji: '📍', name: 'Prepositions', words: ['preposition', ' in ', ' on ', ' at ', ' to ', ' for ', ' of ', ' with '] },
  { id: 'plural', emoji: '👥', name: 'Plurals & countables', words: ['plural', 'countable', 'uncountable', 'many', 'much'] },
  { id: 'order', emoji: '🔀', name: 'Word order & questions', words: ['word order', 'order', 'question form', 'position'] },
  { id: 'words', emoji: '📝', name: 'Word choice & spelling', words: ['word', 'spelling', 'collocation', 'natural', 'meaning', 'pronunciation', 'instead'] },
];
export const OTHER = { id: 'other', emoji: '🧩', name: 'Other' };

export function categorise(why = '') {
  const t = ` ${why.toLowerCase()} `;
  return CATEGORIES.find((c) => c.words.some((w) => t.includes(w))) || OTHER;
}

// The 4 groups on the page (design 13). The AI marks each correction with a type; older feedback has
// no type, so the explanation decides.
export const GROUPS = [
  { id: 'grammar', name: 'Grammar', tone: 'rose' },
  { id: 'words', name: 'Words', tone: 'amber' },
  { id: 'sounds', name: 'Sounds', tone: 'peach' },
  { id: 'fluency', name: 'Fluency', tone: 'coral' },
];
export function groupOf(type = '', why = '') {
  const t = String(type).toLowerCase();
  if (/pronunc|sound/.test(t)) return 'sounds';
  if (/vocab|word choice|collocation|spelling/.test(t)) return 'words';
  if (/fluen|filler|linking/.test(t)) return 'fluency';
  if (t) return 'grammar';
  const w = String(why).toLowerCase();
  if (/pronunc|sound|tongue/.test(w)) return 'sounds';
  if (/filler|linking|pause/.test(w)) return 'fluency';
  return categorise(why).id === 'words' ? 'words' : 'grammar';
}

/** Did the student say the right sentence? Most of its words, in any small variation, are enough. */
export function saidRight(heard, target) {
  const words = (s) => norm(s).split(' ').filter(Boolean);
  const want = words(target);
  if (!want.length) return false;
  const got = new Set(words(heard));
  const hit = want.filter((w) => got.has(w)).length;
  return hit / want.length >= 0.8;
}

const norm = (s) => s.toLowerCase().replace(/[^a-z' ]/g, '').replace(/\s+/g, ' ').trim();

// Newest first; the same wrong sentence is kept once (with how many times it happened).
export function collectMistakes(attempts) {
  const byText = new Map();
  for (const a of attempts) {
    (a.feedback?.corrections || []).forEach((c, i) => {
      if (!c?.original || !c?.better || norm(c.original) === norm(c.better)) return;
      const k = norm(c.original);
      const seen = byText.get(k);
      if (seen) {
        seen.times++;
        return;
      }
      byText.set(k, {
        key: `${a.id}:${i}`,
        original: c.original,
        better: c.better,
        why: c.why || '',
        part: a.part,
        question: a.question_text,
        date: a.created_at,
        category: categorise(c.why),
        group: groupOf(c.type, c.why),
        times: 1,
      });
    });
  }
  return [...byText.values()];
}
