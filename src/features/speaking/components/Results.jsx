// Results: 16 (practising one part) and 08 (full mock test), on the official 0–75 scale.
// Each answer is written down by the AI (transcriber), then marked by the AI coach automatically,
// so the score appears on its own a few seconds after the test. Everything stays saved in History.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useT } from '../../../i18n/index.js';
import { aiEnabled, api } from '../../../shared/lib/api.js';
import { useApp } from '../../../app/state.jsx';
import { PART_KEYS } from '../data/parts.js';
import { analyse } from '../lib/metrics.js';
import { transcriber, useTranscription } from '../lib/transcriber.js';
import { CRITERIA, answerScore, averageCriteria, groupScore, markTranscript, sessionScore, weakestCriterion } from '../lib/results.js';
import { levelFor, pointsToNext } from '../lib/scale.js';
import { Button, PartTag, StatPill } from '../ui/controls.jsx';
import SpIcon from '../ui/Icon.jsx';
import { AudioPlayer } from '../ui/voice.jsx';
import { CriteriaBar, LevelScale, ScoreRing } from '../ui/score.jsx';
import MarkedText, { MarkLegend } from '../ui/MarkedText.jsx';
import { useRecordingUrl } from './AnswerReview.jsx';
import './results.css';

const PART_NAMES = { '1.1': 'Part 1.1', '1.2': 'Part 1.2', 2: 'Part 2', 3: 'Part 3' };
const PART_TITLES = { '1.1': 'About you', '1.2': 'Compare two pictures', 2: 'Tell a story', 3: 'Argue a point' };
const clock = (s) => {
  const v = Math.max(0, Math.round(s || 0));
  return `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`;
};
const levelName = (t, id) => (id === 'below' ? t('Below B1') : id);
const isSaved = (row) => !row.saving && !/^(unsaved|guest)/.test(String(row.id));

// Local demo only (no AI there): `localStorage.zp_fake_ai = 1` makes up marks so the screen can be checked.
const FAKE_AI = import.meta.env.DEV && !aiEnabled && typeof localStorage !== 'undefined' && localStorage.getItem('zp_fake_ai') === '1';
function fakeFeedback(i) {
  const transcript = 'Umm, at the weekend I usually spend time with my family. On Saturday morning we goes to the bazaar, and then my father cook plov. In the evening I catch up with my friends.';
  const n = (x) => Math.max(3, Math.min(10, x + (i % 3) - 1));
  return {
    transcript,
    scores: { fluency: n(7), vocabulary: n(8), grammar: n(6), task: n(7) },
    feedback: {
      summary: 'Good ideas and nice phrases. Watch he / she + s.',
      score_notes: { fluency: 'Good speed. Fewer long pauses than last time.', vocabulary: 'Nice topic words. Try more idioms.', grammar: 'Watch he/she + s.', task: 'You answered the question. Add one example.' },
      praise: [{ type: 'phrase', quote: 'spend time', why: 'Natural phrase.' }, { type: 'phrase', quote: 'catch up with', why: 'Natural phrase.' }],
      corrections: [
        { original: 'we goes', better: 'we go', why: 'With we, use go.', tip: '', type: 'grammar' },
        { original: 'my father cook', better: 'my father cooks', why: 'With he, she and it, add -s to the verb.', tip: '', type: 'grammar' },
      ],
      next_steps: ['Add a reason and an example to every answer.'],
      improved_answer: 'At the weekend I usually spend time with my family. On Saturday mornings we go to the bazaar, and then my father cooks plov. In the evening I catch up with my friends.',
    },
  };
}

/**
 * Gets the AI text and marks for one answer, once, in the background.
 * Returns { state: 'saving' | 'listening' | 'marking' | 'done' | 'short' | 'off' | 'error', error }.
 */
function useMarking(row, index) {
  const { patchAttempt } = useApp() || {};
  const job = useTranscription(isSaved(row) ? row.id : null);
  const [state, setState] = useState('');
  const [error, setError] = useState('');
  const asked = useRef(false);

  // The AI transcript arrived: keep it with the answer.
  useEffect(() => {
    const res = job?.status === 'done' ? job.result : null;
    if (!res || row.transcript_source === 'ai' || row.feedback) return;
    patchAttempt?.(row.id, { transcript: res.transcript, transcript_segments: res.segments, transcript_source: 'ai', word_count: res.word_count, wpm: res.wpm, filler_count: res.filler_count });
  }, [job, row.id, row.transcript_source, row.feedback, patchAttempt]);

  // Answers from a reloaded page were never sent to the transcriber: send them now.
  useEffect(() => {
    if (!aiEnabled || !isSaved(row) || job || row.feedback || row.transcript_source === 'ai') return;
    if ((row.duration_sec || 0) < 2) return;
    transcriber.enqueue(row.id, {
      blob: row.localBlob,
      loadBlob: async () => {
        const signed = await api.getRecordingUrl(row);
        return signed ? (await fetch(signed)).blob() : null;
      },
    });
  }, [row, job]);

  const text = row.transcript || '';
  const ready = row.transcript_source === 'ai' || job?.status === 'error' || (!job && text.trim());
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;

  useEffect(() => {
    if (row.feedback || asked.current || !isSaved(row)) return;
    if (FAKE_AI) {
      asked.current = true;
      setState('marking');
      // No cleanup on purpose: `asked` stops a second run, and the marks must still arrive.
      setTimeout(() => {
        const f = fakeFeedback(index);
        patchAttempt?.(row.id, { transcript: f.transcript, transcript_source: 'ai', feedback: f.feedback, scores: { ...f.scores, level: 'B2' } });
      }, 1200 + index * 400);
      return undefined;
    }
    if (!aiEnabled || !ready || words < 5) return;
    asked.current = true;
    setState('marking');
    api
      .requestFeedback(row.id, text)
      .then((res) => patchAttempt?.(row.id, { feedback: res.feedback, scores: res.scores, transcript: text }))
      .catch((e) => {
        setError(e.message);
        setState('error');
      });
    return undefined;
  }, [row, ready, words, text, index, patchAttempt]);

  if (row.feedback) return { state: 'done' };
  if (row.saving) return { state: 'saving' };
  if (state === 'error') return { state, error };
  if (FAKE_AI) return { state: 'marking' };
  if (!aiEnabled || !isSaved(row)) return { state: 'off' };
  if (state === 'marking') return { state };
  if (job?.status === 'waiting' || job?.status === 'working') return { state: 'listening' };
  if (ready && words < 5) return { state: 'short' };
  return { state: 'listening' };
}

export default function Results({ results, steps, mode, onAgain }) {
  const t = useT();
  const navigate = useNavigate();
  // The AI coach page, with the question ready (and the answer attached when there is one).
  const openCoach = (text, attemptId) => navigate('/coach', { state: { text, attemptId } });
  const { attempts } = useApp() || {};
  // Fresh copies: answers gain their text and marks while this page is open.
  const rows = results.map((r) => attempts?.find((a) => a.id === r.row.id) || r.row);
  const ids = new Set(rows.map((r) => r.id));
  const parts = PART_KEYS.filter((p) => rows.some((r) => String(r.part) === p));
  const mock = parts.length > 1;
  const one = !mock ? parts[0] : null;

  const score = sessionScore(rows);
  const crit = averageCriteria(rows);
  const scored = rows.filter((r) => answerScore(r.scores) != null).length;
  const level = score != null ? levelFor(score) : null;
  const next = score != null ? pointsToNext(score) : null;

  // Compared with earlier marked answers (this part, or everything for a mock test).
  const before = useMemo(() => {
    const old = (attempts || []).filter((a) => !ids.has(a.id) && answerScore(a.scores) != null && (mock || String(a.part) === one));
    return old.length ? groupScore(old) : null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempts?.length, one, mock]);
  const delta = score != null && before != null ? score - before : null;

  // Notes, strengths and fixes collected from all the answers.
  const fbs = rows.map((r) => r.feedback).filter(Boolean);
  const weak = weakestCriterion(crit);
  const note = (k) => [...fbs].reverse().find((f) => f.score_notes?.[k])?.score_notes[k];
  const strong = fbs.find((f) => f.praise?.length)?.praise[0];
  const workOn = fbs.find((f) => f.next_steps?.length)?.next_steps[0] || (weak && note(weak));
  // The first three different mistakes.
  const fixes = [];
  for (const c of fbs.flatMap((f) => f.corrections || [])) {
    const k = `${c.original}→${c.better}`.toLowerCase();
    if (c.original && c.better && !fixes.some((x) => x.k === k)) fixes.push({ ...c, k });
    if (fixes.length === 3) break;
  }

  const partLabel = one ? t(PART_NAMES[one]) : '';
  const nextPart = one && PART_KEYS[PART_KEYS.indexOf(one) + 1];
  const partScores = parts.map((p) => ({ p, s: groupScore(rows.filter((r) => String(r.part) === p)) }));
  const weakestPart = [...partScores].filter((x) => x.s != null).sort((a, b) => a.s - b.s)[0]?.p;
  const date = new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'long' });
  const off = !aiEnabled && !FAKE_AI;

  const coachText =
    score != null
      ? t('I got {score}/75 ({level}) in my {what}. What should I practise first to improve?', { score, level: levelName(t, level), what: mock ? t('mock test') : partLabel })
      : '';

  return (
    <div className="rs">
      <div className="rs__top">
        <nav className="rs__crumbs" aria-label={t('Breadcrumb')}>
          <Link to="/speaking">{t('Practice')}</Link>
          <span aria-hidden="true">/</span>
          <span>{mock ? t('Full mock test') : `${partLabel} · ${t(PART_TITLES[one])}`}</span>
          <span aria-hidden="true">/</span>
          <b>{t('Result')}</b>
        </nav>
        <div className="rs__topbtns">
          <Button kind="secondary" icon="refresh" onClick={onAgain}>
            {mock ? t('Another mock test') : t('Try {part} again', { part: partLabel })}
          </Button>
          {nextPart && (
            <Button to={`/practice/${nextPart}/random`} icon="arrow-right" iconSide="right">
              {t('Go on to {part}', { part: t(PART_NAMES[nextPart]) })}
            </Button>
          )}
        </div>
      </div>

      {/* ---------- Score hero ---------- */}
      <section className="rs-hero sp-card">
        <div className="rs-hero__ring">
          {score != null ? (
            <ScoreRing value={score} size={210} />
          ) : (
            <div className="rs-wait" role="status">
              {off ? <SpIcon name="sparkle" size={40} /> : <span className="spinner" />}
            </div>
          )}
        </div>
        <div className="rs-hero__body">
          {score != null ? (
            <>
              <p className="rs-kicker">{mock ? t('Mock test · {date}', { date }) : t('Your {part} mark', { part: partLabel })}</p>
              <h1 className="sp-h1">
                {level === 'below' ? t('You’re speaking below B1') : t('You’re speaking at {level}', { level })}
              </h1>
              <p className="rs-hero__line">
                {delta != null && (
                  <span className={delta >= 0 ? 'rs-up' : 'rs-down'}>
                    {delta >= 0 ? '+' : '−'}
                    {Math.abs(delta)} {mock ? t('points compared with your average.') : t('points compared with your earlier {part} answers.', { part: partLabel })}{' '}
                  </span>
                )}
                {next && (next.points === 1 ? t('1 more point to reach {level}.', { level: next.level }) : t('{n} more points to reach {level}.', { n: next.points, level: next.level }))}
                {scored < rows.length && <span className="rs-muted"> {t('{a} of {b} answers marked so far.', { a: scored, b: rows.length })}</span>}
              </p>
              <LevelScale score={score} />
              {aiEnabled && (
                <Button kind="secondary" icon="chat" className="rs-coach" onClick={() => openCoach(coachText)}>
                  {t('Talk this result through with AI coach')}
                </Button>
              )}
            </>
          ) : off ? (
            <>
              <h1 className="sp-h2">{t('Well done! Your answers are saved.')}</h1>
              <p className="rs-muted">{t('Scores need the AI check, which is switched off here. Listen to your answers below.')}</p>
            </>
          ) : (
            <>
              <h1 className="sp-h2">{t('Checking your answers…')}</h1>
              <p className="rs-muted">{t('The AI is writing down and marking each answer. Your score appears here in a few seconds.')}</p>
            </>
          )}
        </div>
      </section>

      {/* ---------- Criteria ---------- */}
      {crit && (
        <section className="rs-sec">
          <h2 className="sp-h3">{t('How you did')}</h2>
          <div className="rs-crit">
            {CRITERIA.map(([k, name]) => (
              <div key={k} className={`rs-crit__card sp-card ${k === weak ? 'is-weak' : ''}`}>
                <CriteriaBar label={t(name)} score={crit[k]} tone={crit[k] >= 7 ? 'green' : crit[k] >= 5 ? 'amber' : 'rose'} note={note(k)} />
              </div>
            ))}
          </div>
          {(strong || workOn) && (
            <div className="rs-sw">
              {strong && (
                <p>
                  <b className="rs-good">{t('Strong:')}</b> “{strong.quote}” — {strong.why}
                </p>
              )}
              {workOn && (
                <p>
                  <b className="rs-work">{t('Work on:')}</b> {workOn}
                </p>
              )}
            </div>
          )}
        </section>
      )}

      {/* ---------- By part (mock) ---------- */}
      {mock && (
        <section className="rs-sec">
          <h2 className="sp-h3">{t('By part')}</h2>
          <div className="rs-parts sp-card">
            {partScores.map(({ p, s }) => (
              <div key={p} className="rs-part">
                <PartTag part={p} />
                <span className="rs-part__name">{t(PART_TITLES[p])}</span>
                <span className="rs-part__bar">
                  <span style={{ width: `${((s || 0) / 75) * 100}%` }} />
                </span>
                <span className="rs-part__score sp-num">{s != null ? `${s} / 75` : '…'}</span>
                <Link className="rs-part__again" to={`/practice/${p}/random`}>
                  {t('Try again')}
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ---------- Answers + fixes ---------- */}
      <section className="rs-sec">
        <div className="rs-sec__head">
          <h2 className="sp-h3">{mock ? t('Your answers') : t('Question by question')}</h2>
          {mode !== 'guest' && (
            <span className="rs-saved">
              <SpIcon name="check" size={16} /> {t('All {n} answers saved to My recordings', { n: rows.length })}
            </span>
          )}
        </div>
        <div className={fixes.length ? 'rs-answers rs-answers--fixes' : 'rs-answers'}>
          <div className="rs-list">
            {rows.map((row, i) => (
              <AnswerCard key={row.id || i} row={row} step={results[i].step} index={i} n={i + 1} defaultOpen={!mock && i === 0} />
            ))}
          </div>
          {fixes.length > 0 && (
            <aside className="rs-fixes">
              <h3 className="sp-h4">{t('Fix these next')}</h3>
              {fixes.map((f, i) => (
                <div key={i} className="rs-fix sp-card">
                  <span className="rs-fix__n">{i + 1}</span>
                  <p className="rs-fix__pair">
                    <del>{f.original}</del> → <ins>{f.better}</ins>
                  </p>
                  {f.why && <p className="rs-muted sp-body-s">{f.why}</p>}
                </div>
              ))}
              <Link className="rs-fix__all" to="/mistakes">
                {t('See all my mistakes')} →
              </Link>
            </aside>
          )}
        </div>
      </section>

      <div className="rs__end">
        {mock && weakestPart ? (
          <Button to={`/practice/${weakestPart}/random`} size="l">
            {t('Practise {part}, your weakest part', { part: t(PART_NAMES[weakestPart]) })}
          </Button>
        ) : nextPart ? (
          <Button to={`/practice/${nextPart}/random`} size="l">
            {t('Go on to {part}', { part: t(PART_NAMES[nextPart]) })}
          </Button>
        ) : (
          <Button to="/mock" size="l">
            {t('Take a full mock test')}
          </Button>
        )}
        <Button kind="secondary" size="l" to="/progress">
          {t('See my progress')}
        </Button>
      </div>
      {steps?.length !== rows.length && <p className="rs-muted rs-center">{t('You ended the test early. Only finished answers are shown.')}</p>}
    </div>
  );
}

/* ---------- One answer (accordion) ---------- */

/** One answer. `bare` = just the opened inside, for lists that draw their own row (My recordings). */
export function AnswerCard({ row, step, index, n, defaultOpen, bare = false }) {
  const t = useT();
  const navigate = useNavigate();
  const [isOpen, setOpen] = useState(defaultOpen);
  const open = bare || isOpen;
  const [tab, setTab] = useState('yours');
  const marking = useMarking(row, index);
  const url = useRecordingUrl(row, open);
  const s = answerScore(row.scores);
  const text = row.transcript || '';
  const m = analyse(text, row.duration_sec || 0, row.target_sec);
  const fb = row.feedback;
  const parts = useMemo(() => markTranscript(text, fb), [text, fb]);
  const bodyId = `rs-a-${index}`;

  const status = {
    saving: t('Saving…'),
    listening: t('Writing down what you said…'),
    marking: t('Marking…'),
    short: t('Too short to mark'),
    off: t('Saved'),
    error: t('Could not mark'),
  }[marking.state];

  const summary = fb?.summary ? fb.summary.split(/(?<=[.!?])\s/)[0] : status;

  return (
    <article className={bare ? 'rs-a rs-a--bare' : `rs-a sp-card ${open ? 'is-open' : ''}`}>
      {!bare && (
      <button type="button" className="rs-a__head" aria-expanded={open} aria-controls={bodyId} onClick={() => setOpen(!open)}>
        <span className="rs-a__q">
          <small>Q</small>
          {n}
        </span>
        <span className="rs-a__title">
          <b>{step?.prompt || row.question_text}</b>
          <small>
            {clock(row.duration_sec)} · {summary}
          </small>
        </span>
        <span className={`rs-a__score sp-num ${s == null ? 'is-wait' : ''}`}>
          {s != null ? (
            <>
              {s} <small>/ 75</small>
            </>
          ) : marking.state === 'listening' || marking.state === 'marking' || marking.state === 'saving' ? (
            <span className="spinner spinner--small" aria-label={status} />
          ) : (
            '—'
          )}
        </span>
        <SpIcon name="chevron-down" size={20} className="rs-a__chev" />
      </button>
      )}

      {open && (
        <div className="rs-a__body" id={bodyId}>
          {url ? <AudioPlayer src={url} duration={row.duration_sec} seed={index + 3} /> : <p className="rs-muted">{row.localBlob || row.recording_path ? t('Loading recording…') : t('No recording')}</p>}
          <div className="rs-pills">
            <StatPill icon="clock">
              {clock(row.duration_sec)} / {clock(row.target_sec)}
            </StatPill>
            <StatPill>{t('{n} words', { n: m.words })}</StatPill>
            <StatPill>{t('{n} words / min', { n: m.wpm })}</StatPill>
            <StatPill tone={m.fillers > 3 ? 'coral' : 'neutral'}>{m.fillers === 1 ? t('1 filler') : t('{n} fillers', { n: m.fillers })}</StatPill>
            {fb && <StatPill tone="rose">{t('{n} grammar fixes', { n: fb.corrections?.length || 0 })}</StatPill>}
            {fb && <StatPill tone="green">{t('{n} strong phrases', { n: fb.praise?.length || 0 })}</StatPill>}
          </div>

          {fb?.improved_answer && (
            <div className="rs-tabs" role="tablist">
              <button type="button" role="tab" aria-selected={tab === 'yours'} className={tab === 'yours' ? 'is-on' : ''} onClick={() => setTab('yours')}>
                {t('Your answer')}
              </button>
              <button type="button" role="tab" aria-selected={tab === 'better'} className={tab === 'better' ? 'is-on' : ''} onClick={() => setTab('better')}>
                {t('Better version')}
              </button>
            </div>
          )}

          {tab === 'better' && fb?.improved_answer ? (
            <p className="rs-better">{fb.improved_answer}</p>
          ) : text.trim() ? (
            <MarkedText parts={parts} legend={false} />
          ) : (
            <p className="rs-muted">{status}</p>
          )}
          {marking.state === 'error' && <p className="notice notice--warn">{marking.error}</p>}

          <div className="rs-a__foot">
            {fb && aiEnabled && (
              <Button kind="secondary" icon="sparkle" onClick={() => navigate('/coach', { state: { text: t('Why did I get {score}/75? How can I improve this answer?', { score: s }), attemptId: row.id } })}>
                {t('AI feedback')}
              </Button>
            )}
            <Button kind="ghost" icon="refresh" to={`/practice/${row.part}/${String(row.question_id).replace(/-q[456]$/, '')}`}>
              {t('Retry this question')}
            </Button>
            {fb && <MarkLegend />}
          </div>
        </div>
      )}
    </article>
  );
}
