// S13 Mock test: the real exam start to finish (3 × Part 1.1, 3 × Part 1.2, Part 2, Part 3), the real
// timers, no pauses, then a report the AI fills in as it marks each answer.
//   landing → run (the practice runner in 'mock' mode) → report
// Past tests come from the student's saved 'mock' answers (lib/mock.js), the old site's included.
// When every answer is marked: the "You" marker moves to the new score (spec 4.3) and +30 XP (spec 4.5).
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useT } from '../../../../i18n/index.js';
import { useApp } from '../../../../app/state.jsx';
import { mockExamSteps } from '../../../../shared/lib/steps.js';
import { forgetAnswers, useAnswers } from '../../lib/answer.js';
import { MOCK_EVERY_DAYS, PART_ORDER, biggestWin, liveReport, mockSessions, nextMockIn } from '../../lib/mock.js';
import { levelForScore } from '../../lib/levels.js';
import { update, useStair } from '../../lib/store.js';
import { ZS_PATHS } from '../../routes.js';
import { ScoreRing } from '../../ui/voice.jsx';
import ZIcon from '../../ui/Icon.jsx';
import { Run } from '../practice/PracticeRun.jsx';
import AnswerResult from '../practice/AnswerResult.jsx';
import '../../ui/cards.css';
import '../practice/practice.css';
import './mock.css';

const PART_INFO = {
  '1.1': ['Short questions', '3 × 30 s'],
  '1.2': ['Compare two pictures', '45 s + 2 × 30 s'],
  2: ['Tell a story', '1 min plan · 2 min talk'],
  3: ['Argue a point', '1 min plan · 2 min talk'],
};
const PART_TAG = { '1.1': 'zs-part--1', '1.2': 'zs-part--1', 2: 'zs-part--2', 3: 'zs-part--3' };
const TERMINAL = ['done', 'signed-out', 'no-ai', 'silent', 'error'];

function PartBars({ parts }) {
  const t = useT();
  return (
    <div className="zs-mock__bars">
      {PART_ORDER.map((p) => (
        <div key={p} className="zs-mock__bar">
          <div className="zs-mock__bartop">
            <span>{t('Part {n}', { n: p })}</span>
            <b>{parts[p] != null ? t('{n} / 75', { n: parts[p] }) : '—'}</b>
          </div>
          <div className="zs-mock__track">
            <span className={PART_TAG[p]} style={{ width: `${((parts[p] || 0) / 75) * 100}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

function WinLine({ parts }) {
  const t = useT();
  const win = biggestWin(parts);
  if (!win) return null;
  return (
    <p className="zs-mock__win">
      <b>{t('Biggest win available:')}</b> {t('Part {p}. Working on it could add about {n} points.', { p: win.part, n: win.points })}
    </p>
  );
}

function Landing({ onStart }) {
  const t = useT();
  const { user: account, attempts } = useApp();
  const sessions = useMemo(() => mockSessions(attempts), [attempts]);
  const last = sessions.find((s) => s.score != null) || null;
  const prev = last ? sessions.slice(sessions.indexOf(last) + 1).find((s) => s.score != null) : null;
  const due = nextMockIn(sessions[0]?.at);
  const date = (iso) => new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });

  return (
    <div className="zs-page zs-mock">
      <div className="zs-mock__layout">
        <section className="zs-card zs-mock__intro">
          <span className="zs-label">{t('Full mock test')}</span>
          <h1>{t('The real exam, start to finish.')}</h1>
          <p className="zs-soft">{t('All 4 parts in order, with the examiner’s voice and the real timers. No pauses. You get a full report and a new score for your stair.')}</p>
          <ol className="zs-mock__parts">
            {PART_ORDER.map((p) => (
              <li key={p}>
                <span className={`zs-part ${PART_TAG[p]}`}>{p}</span>
                <b>{t(PART_INFO[p][0])}</b>
                <span className="zs-muted">{t(PART_INFO[p][1])}</span>
              </li>
            ))}
          </ol>
          <div className="zs-mock__go">
            <button type="button" className="zs-btn zs-btn--primary" onClick={onStart}>
              <ZIcon name="play" size={16} />
              {t('Start mock test · {n} min', { n: 15 })}
            </button>
            <span className="zs-muted">
              {due == null
                ? t('Suggested every 2 weeks · your first one sets your starting score')
                : due === 0
                  ? t('Suggested every 2 weeks · one is due now')
                  : t('Suggested every {w} weeks · next one in {n} days', { w: MOCK_EVERY_DAYS / 7, n: due })}
            </span>
          </div>
          {!account && <p className="zs-sample">{t('Log in first: only a logged-in test is saved and marked by the AI.')}</p>}
        </section>

        <section className="zs-card zs-mock__last">
          {last ? (
            <>
              <div className="zs-mock__lasthead">
                <span className="zs-muted">{t('Last mock · {d}', { d: date(last.at) })}</span>
                <Link to={ZS_PATHS.results}>{t('Full report')}</Link>
              </div>
              <div className="zs-mock__big">
                <strong>{last.score}</strong>
                <span>{t('of 75 · {l}', { l: levelForScore(last.score) })}</span>
                {prev && (
                  <span className={last.score >= prev.score ? 'is-up' : 'is-down'}>
                    {last.score >= prev.score ? '+' : ''}
                    {t('{n} vs {d}', { n: last.score - prev.score, d: date(prev.at) })}
                  </span>
                )}
              </div>
              <PartBars parts={last.parts} />
              <WinLine parts={last.parts} />
            </>
          ) : (
            <div className="zs-mock__none">
              <h2>{t('No mock test yet')}</h2>
              <p className="zs-soft">{t('Your first mock test sets your starting score. After that, one every two weeks shows how far you have climbed.')}</p>
            </div>
          )}
        </section>
      </div>

      <section className="zs-mock__before" aria-label={t('Before you start')}>
        <b>{t('Before you start:')}</b>
        <span>{t('Quiet room')}</span>
        <span aria-hidden="true">·</span>
        <span>{t('Headphones help')}</span>
        <span aria-hidden="true">·</span>
        <span>{t('Keep this page open until the end')}</span>
        <span aria-hidden="true">·</span>
        <span>{t('You cannot pause')}</span>
      </section>
    </div>
  );
}

function Report({ steps, runId, ended }) {
  const t = useT();
  const { user, summary } = useStair();
  const keys = useMemo(() => steps.map((_, i) => `${runId}-${i}`), [steps, runId]);
  const answers = useAnswers(keys);
  const given = answers.filter(Boolean);
  const report = liveReport(given.map((a) => ({ part: a.step.part, scores: a.status === 'done' ? a.scores : null })));
  const finished = given.length > 0 && given.every((a) => TERMINAL.includes(a.status));
  const applied = useRef(false);

  // Every answer marked: move the "You" marker and give the mock-test XP, once.
  useEffect(() => {
    if (!finished || applied.current || report.score == null || user.lastMock === runId) return;
    applied.current = true;
    update((s) => ({ ...s, user: { ...s.user, score: report.score, lastMock: runId, xpWeek: (s.user.xpWeek || 0) + 30 } }));
  }, [finished, report.score, runId, user.lastMock]);

  const next = summary.current;
  return (
    <div className="zs-page zs-prun zs-mockrep">
      <div className="zs-mockrep__head">
        <div>
          <span className="zs-label">{t('Mock test report')}</span>
          <h1 className="zs-title">{report.score != null ? t('Your score: {n} of 75', { n: report.score }) : t('Your answers are in')}</h1>
          <p className="zs-muted" aria-live="polite">
            {!given.length
              ? t('The test ended before any answer was recorded.')
              : finished
                ? report.marked
                  ? t('All marked. {m} of {n} answers got a score.', { m: report.marked, n: given.length })
                  : t('Your answers are saved, but none could be marked.')
                : t('The AI is marking your answers · {m} of {n} done', { m: given.filter((a) => TERMINAL.includes(a.status)).length, n: given.length })}
            {ended && given.length < steps.length && ` ${t('You ended the test after {n} of {total} questions.', { n: given.length, total: steps.length })}`}
          </p>
        </div>
        {report.score != null && <ScoreRing score={report.score} />}
      </div>

      {report.marked > 0 && (
        <section className="zs-card zs-mockrep__parts">
          <PartBars parts={report.parts} />
          <WinLine parts={report.parts} />
          {finished && user.lastMock === runId && (
            <p className="zs-mockrep__moved">
              ✓ {t('Your “You” marker moved to {n}/75. +30 XP.', { n: report.score })}
            </p>
          )}
        </section>
      )}

      {given.map((a, i) => (
        <AnswerResult key={keys[i]} answerKey={keys[i]} step={a.step} n={i + 1} total={steps.length} level={user.level} goal={user.goal} startOpen={false} />
      ))}

      <div className="zs-prun__again">
        {next && (
          <Link to={ZS_PATHS.step(next.id)} className="zs-btn zs-btn--primary">
            {t('Do my next step')}
          </Link>
        )}
        <Link to={ZS_PATHS.home} className="zs-btn zs-btn--secondary">
          {t('Back to my staircase')}
        </Link>
      </div>
    </div>
  );
}

/** /mock (landing) · /mock/test (running: a focus page, no menus) · /mock/report. The test lives in this component's memory. */
export default function Mock() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const phase = pathname.endsWith('/test') ? 'run' : pathname.endsWith('/report') ? 'report' : 'landing';
  const [steps, setSteps] = useState(null);
  const [ended, setEnded] = useState(false);
  const runId = useRef('');

  // Leaving the page lets go of this test's recordings.
  useEffect(() => () => runId.current && forgetAnswers(runId.current), []);

  function start() {
    if (runId.current) forgetAnswers(runId.current);
    runId.current = `mock-${Date.now()}`;
    setSteps(mockExamSteps());
    setEnded(false);
    navigate(`${ZS_PATHS.mock}/test`);
  }

  // Reloaded in the middle (the test is not saved half-way): back to the start.
  if (phase !== 'landing' && !steps) return <Navigate to={ZS_PATHS.mock} replace />;
  if (phase === 'run') {
    return (
      <Run
        steps={steps}
        mode="mock"
        runId={runId.current}
        onFinish={(early) => {
          setEnded(!!early);
          navigate(`${ZS_PATHS.mock}/report`, { replace: true });
        }}
      />
    );
  }
  if (phase === 'report') return <Report steps={steps} runId={runId.current} ended={ended} />;
  return <Landing onStart={start} />;
}
