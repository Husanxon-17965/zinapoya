// The real AI feedback (server mode "feedback", supabase/functions/feedback) turned into the shape the
// section's feedback block draws (ui/FeedbackBlock.jsx). Pure: checked in aiFeedback.test.js.
import { analyse } from '../../speaking/lib/metrics.js';
import { CRITERIA, markTranscript } from '../../speaking/lib/results.js';

const WORD = (n) => (n >= 8 ? 'Strong' : n >= 6 ? 'Good' : n >= 4 ? 'Okay' : 'Needs work');
const TONE = (n) => (n >= 7 ? 'good' : n >= 4 ? 'ok' : 'low');

/** { criteria, fixes, nextLevel, better, asks, stats, transcript parts } from the server's feedback + scores. */
export function toBlock(feedback, scores, transcript, score, durationSec) {
  const m = analyse(transcript || '', durationSec || 1, durationSec || 1);
  const corrections = (feedback?.corrections || []).filter((c) => c.original && c.better && c.original.trim().toLowerCase() !== c.better.trim().toLowerCase());
  return {
    criteria: CRITERIA.map(([k, label]) => {
      const n = Math.max(0, Math.min(10, Number(scores?.[k]) || 0));
      return { k: label, v: WORD(n), pct: n * 10, tone: TONE(n), note: feedback?.score_notes?.[k] || '' };
    }),
    fixes: corrections.slice(0, 2).map((c) => ({ bad: c.original, good: c.better, why: [c.why, c.tip].filter(Boolean).join(' ') })),
    nextLevel: { tip: feedback?.structure || feedback?.summary || '', shape: (feedback?.next_steps || []).slice(0, 2).join(' ') },
    better: feedback?.improved_answer || '',
    summary: feedback?.summary || '',
    praise: feedback?.praise || [],
    asks: [score != null ? `Why did I get ${score}?` : 'How can I improve this answer?', 'Give me another example', 'How do I sound less nervous?'],
    stats: { words: m.words, wpm: m.wpm, fillers: m.fillers, fixes: corrections.length, strong: (feedback?.praise || []).length },
    marked: markTranscript(transcript || '', feedback),
  };
}
