// Ask the coach (spec S17): what the real AI coach (server mode "chat", supabase/functions/feedback) is
// told about the student, the four start chips, and "Try saying: …" pulled out of an answer.
// The server reads at most 800 characters of context, added in front of the first question.
// Taken from the site's own coach (features/speaking/pages/Coach.jsx). Plain functions: coach.test.js.
import { answerScore, groupScore } from '../../speaking/lib/results.js';
import { levelFor } from '../../speaking/lib/scale.js';

const PART_NAMES = { '1.1': 'Part 1.1', '1.2': 'Part 1.2', 2: 'Part 2', 3: 'Part 3' };
export const CONTEXT_MAX = 800;

/** What the coach should know about the student, in a few sentences. */
export function aboutMe(attempts, stair) {
  const marked = attempts.filter((a) => answerScore(a.scores) != null).slice(0, 40);
  const bits = [];
  if (stair) bits.push(`I am ${stair.level}, aiming for ${stair.goal}${stair.weeks != null ? ` in ${stair.weeks} weeks` : ''}.`);
  if (marked.length) {
    const avg = groupScore(marked);
    const byPart = Object.keys(PART_NAMES)
      .map((p) => [p, groupScore(marked.filter((a) => String(a.part) === p))])
      .filter(([, s]) => s != null)
      .sort((a, b) => a[1] - b[1]);
    const mistakes = marked
      .flatMap((a) => a.feedback?.corrections || [])
      .slice(0, 4)
      .map((c) => `${c.original} → ${c.better}`);
    bits.push(`My average is ${avg}/75 (${levelFor(avg) === 'below' ? 'below B1' : levelFor(avg)}).`);
    if (byPart.length > 1) bits.push(`Weakest part: ${PART_NAMES[byPart[0][0]]} (${byPart[0][1]}/75).`);
    if (mistakes.length) bits.push(`Recent mistakes: ${mistakes.join('; ')}.`);
  }
  return bits.join(' ');
}

/** One answer the chat is about, in a few lines. */
export function aboutAnswer(a) {
  if (!a) return '';
  const s = answerScore(a.scores);
  const sc = a.scores;
  const marks = sc ? ` (fluency ${sc.fluency}, vocabulary ${sc.vocabulary}, grammar ${sc.grammar}, task ${sc.task} out of 10)` : '';
  const said = (a.transcript || '').replace(/\s+/g, ' ').trim().slice(0, 260);
  const fixes = (a.feedback?.corrections || []).slice(0, 3).map((c) => `${c.original} → ${c.better}`);
  return [
    `My answer to ${PART_NAMES[a.part] || 'a question'}: "${a.question_text}".`,
    s != null ? `Score ${s}/75${marks}.` : '',
    said ? `I said: "${said}"` : '',
    fixes.length ? `Mistakes: ${fixes.join('; ')}.` : '',
  ]
    .filter(Boolean)
    .join(' ');
}

/** The messages for the server: the context goes in front of the first question, within 800 characters. */
export function forServer(messages, context) {
  return messages.map((m, i) => {
    if (i !== 0 || !context) return { role: m.role, text: m.text };
    const room = Math.max(0, CONTEXT_MAX - m.text.length - 4);
    return { role: m.role, text: room > 20 ? `[${context.slice(0, room)}]\n\n${m.text}` : m.text };
  });
}

/** Splits "Try saying: “…”" out of an answer so it can get its own box with a Listen button. */
export function splitTry(text) {
  const m = text.match(/(?:^|\n)\s*\**\s*(?:try saying|say it like this|you can say)\s*:?\**\s*[“"](.+?)[”"]\s*\.?\s*(?:\n|$)/i);
  if (!m) return { body: text, say: '' };
  return { body: text.replace(m[0], '\n').trim(), say: m[1].trim() };
}

/**
 * The four start chips (spec S17 design). Each makes the first message, and says which answer
 * (if any) the chat is about. info: { lastMarked, weeks, minutesPerDay, step, passed, total }.
 */
export const STARTS = [
  {
    id: 'explain',
    title: 'Explain my last feedback',
    line: 'In simple words',
    message: () => 'Explain the feedback on my last answer in simple words. What is the one thing I should change first?',
    about: (info) => info.lastMarked || null,
    needs: (info) => !!info.lastMarked,
  },
  {
    id: 'practise',
    title: 'Practise with me',
    line: 'One question, then tips',
    message: () => 'Give me one real exam question to practise. Wait for my answer, then give me two short tips.',
  },
  { id: 'talk', title: 'Talk mode', line: 'Speak and listen, no typing' },
  {
    id: 'plan',
    title: 'Plan my week',
    line: 'Based on my exam date',
    message: (info) =>
      `Plan my next 7 days of speaking practice. ${info.weeks != null ? `My exam is in ${info.weeks} weeks. ` : ''}I can practise ${info.minutesPerDay || 10} minutes a day. ${
        info.step ? `I am on step ${info.step} of ${info.total} on my stair (${info.passed} passed). ` : ''
      }Keep it short: one line per day.`,
  },
];
