// S16 My results: level now (last 14 days) with a bar to the goal, the score by week, three plain
// insights, recordings with their real AI feedback, "then and now", and links to the full history.
// All from the student's real saved answers (useApp().attempts), the old site's included.
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useT } from '../../../../i18n/index.js';
import { useApp } from '../../../../app/state.jsx';
import { answerScore } from '../../../speaking/lib/results.js';
import { useRecordingUrl } from '../../../speaking/components/AnswerReview.jsx';
import { toBlock } from '../../lib/aiFeedback.js';
import { insights, levelNow, thenAndNow, weeklyScores } from '../../lib/progress.js';
import { levelForScore, levelMin, LEVEL_COLOURS } from '../../lib/levels.js';
import { useStair } from '../../lib/store.js';
import { ZS_PATHS } from '../../routes.js';
import FeedbackBlock, { MarkedText } from '../../ui/FeedbackBlock.jsx';
import ScoreChart from '../../ui/ScoreChart.jsx';
import ZIcon from '../../ui/Icon.jsx';
import '../../ui/cards.css';
import '../step/step.css';
import '../practice/practice.css';
import './results.css';

const PART_TAG = { '1.1': 'zs-part--1', '1.2': 'zs-part--1', 2: 'zs-part--2', 3: 'zs-part--3' };
const PAGE = 8;
const date = (iso) => new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });

function LevelCard({ now, goal }) {
  const t = useT();
  const level = levelForScore(now.score);
  const target = levelMin(goal) ?? 51;
  return (
    <div className="zs-res__level">
      <span className="zs-muted">{now.recent ? t('Your level now · last 14 days') : t('Your level · last {n} answers', { n: now.n })}</span>
      <div className="zs-res__levelnum">
        <strong style={{ color: LEVEL_COLOURS[level] }}>{level}</strong>
        <span>{t('{n} / 75', { n: now.score })}</span>
      </div>
      <div className="zs-res__bar" role="img" aria-label={t('Score {n} of 75. {g} starts at {m}.', { n: now.score, g: goal, m: target })}>
        <span className="zs-res__fill" style={{ width: `${(now.score / 75) * 100}%` }} />
        <i style={{ left: `${(38 / 75) * 100}%` }} />
        <i className="is-goal" style={{ left: `${(target / 75) * 100}%` }} />
      </div>
      <div className="zs-res__ticks">
        <span>38 · B1</span>
        <span className="is-goal">{now.score >= target ? t('{n} · {g} goal reached ✓', { n: target, g: goal }) : t('{n} · {g} goal, {d} to go', { n: target, g: goal, d: target - now.score })}</span>
        <span>75</span>
      </div>
    </div>
  );
}

/** One saved answer: its row, and when opened the recording, what was said and the AI feedback. */
function Recording({ a, level, goal }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState('said');
  const url = useRecordingUrl(a, open);
  const score = answerScore(a.scores);
  const block = open && a.feedback ? toBlock(a.feedback, a.scores, a.transcript, score, a.duration_sec) : null;
  return (
    <li className={`zs-res__rec ${open ? 'is-open' : ''}`}>
      <button type="button" className="zs-res__recrow" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span className={`zs-part ${PART_TAG[a.part] || ''}`}>{a.part}</span>
        <span className="zs-res__recq">{a.question_text}</span>
        <span className="zs-muted zs-res__recd">{date(a.created_at)}</span>
        <span className={`zs-res__recs ${score == null ? 'is-none' : score >= 51 ? 'is-high' : score >= 38 ? '' : 'is-low'}`}>{score ?? '—'}</span>
      </button>
      {open && (
        <div className="zs-res__recbody">
          {url ? <audio src={url} controls preload="none" className="zs-res__audio" /> : a.recording_path ? <p className="zs-muted">{t('Loading the recording…')}</p> : <p className="zs-muted">{t('No recording was kept for this answer.')}</p>}
          {a.transcript && (
            <section className="zs-card zs-said">
              <div className="zs-tabs" role="tablist" aria-label={t('Your answer')}>
                <button type="button" role="tab" aria-selected={tab === 'said'} onClick={() => setTab('said')}>
                  {t('What you said')}
                </button>
                <button type="button" role="tab" aria-selected={tab === 'better'} onClick={() => setTab('better')} disabled={!block?.better}>
                  {t('Better version')}
                </button>
              </div>
              <div role="tabpanel">{tab === 'said' || !block ? <MarkedText parts={block ? block.marked : [a.transcript]} /> : <p className="zs-marked">{block.better}</p>}</div>
            </section>
          )}
          {block ? (
            <FeedbackBlock feedback={block} level={level} goal={goal} words={[]} question={a.question_text} startOpen />
          ) : (
            <p className="zs-muted">{t('This answer has no AI feedback yet.')}</p>
          )}
        </div>
      )}
    </li>
  );
}

function ThenAndNow({ pair }) {
  const t = useT();
  const firstUrl = useRecordingUrl(pair.first);
  const lastUrl = useRecordingUrl(pair.last);
  const s1 = answerScore(pair.first.scores);
  const s2 = answerScore(pair.last.scores);
  return (
    <div className="zs-card zs-res__then">
      <div className="zs-res__thenhead">
        <b>{pair.last.question_text}</b>
        <span className="zs-muted">{t('Then and now')}</span>
      </div>
      <div className="zs-res__thenrow">
        {[
          [pair.first, s1, firstUrl],
          [pair.last, s2, lastUrl],
        ].map(([x, s, url]) => (
          <div key={x.id || x.created_at} className="zs-res__then1">
            <span className="zs-muted">{date(x.created_at)}</span>
            <b>{s}</b>
            {url && <audio src={url} controls preload="none" aria-label={t('Your answer on {d}', { d: date(x.created_at) })} />}
          </div>
        ))}
      </div>
      <p className="zs-soft">{t('Same question, {n} points higher. Listen to both and you will hear the difference.', { n: s2 - s1 })}</p>
    </div>
  );
}

export default function Results() {
  const t = useT();
  const { user: account, attempts, attemptsReady } = useApp();
  const { user } = useStair();
  const [part, setPart] = useState('all');
  const [shown, setShown] = useState(PAGE);

  const sorted = useMemo(() => [...(attempts || [])].sort((a, b) => (a.created_at < b.created_at ? 1 : -1)), [attempts]);
  const now = useMemo(() => levelNow(sorted), [sorted]);
  const weeks = useMemo(() => weeklyScores(sorted), [sorted]);
  const tips = useMemo(() => insights(sorted), [sorted]);
  const pair = useMemo(() => thenAndNow(sorted), [sorted]);
  const list = part === 'all' ? sorted : sorted.filter((a) => String(a.part) === part);
  const minutes = Math.round(sorted.reduce((s, a) => s + (a.duration_sec || 0), 0) / 60);
  const goal = user.goal;

  if (!account) {
    return (
      <div className="zs-page zs-res">
        <h1 className="zs-title">{t('My results')}</h1>
        <div className="zs-card zs-res__empty">
          <p>{t('Log in to see your level, your scores over time and every answer you recorded.')}</p>
          <Link to={`/login?next=${encodeURIComponent(ZS_PATHS.results)}`} className="zs-btn zs-btn--primary">
            {t('Log in')}
          </Link>
        </div>
      </div>
    );
  }
  if (attemptsReady && !sorted.length) {
    return (
      <div className="zs-page zs-res">
        <h1 className="zs-title">{t('My results')}</h1>
        <div className="zs-card zs-res__empty">
          <p>{t('No answers yet. Answer a few questions and your level, scores and recordings appear here.')}</p>
          <Link to={ZS_PATHS.practice} className="zs-btn zs-btn--primary">
            {t('Go to Practice')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="zs-page zs-res">
      <h1 className="zs-title">{t('My results')}</h1>

      <section className="zs-card zs-res__top">
        {now ? <LevelCard now={now} goal={goal} /> : <p className="zs-muted zs-res__level">{t('Your level appears after your first answer is marked by the AI.')}</p>}
        {weeks.length > 0 ? (
          <ScoreChart points={weeks} goal={levelMin(goal) ?? 51} goalLabel={goal} />
        ) : (
          <p className="zs-muted zs-res__nochart">{t('Your score by week appears here once answers are marked.')}</p>
        )}
      </section>

      {tips.length > 0 && (
        <section className="zs-res__tips" aria-label={t('Insights')}>
          {tips.map((i) => (
            <div key={i.kind} className={`zs-card zs-res__tip is-${i.kind}`}>
              <span className="zs-res__tipk">{i.kind === 'good' ? t('Going well') : i.kind === 'work' ? t('Work on this') : t('Next best step')}</span>
              <b>{t(i.title, { ...i.vars, t: t(i.vars.t || ''), c: t(i.vars.c || '') })}</b>
              <span className="zs-muted">{t(i.line, i.vars)}</span>
              {i.topic && (
                <Link to={`${ZS_PATHS.practice}?topic=${i.topic}`} className="zs-res__tiplink">
                  {t('Practise this topic')} →
                </Link>
              )}
            </div>
          ))}
        </section>
      )}

      <section className="zs-card zs-res__recs" aria-label={t('Recordings')}>
        <div className="zs-res__recshead">
          <h2>{t('Recordings')}</h2>
          <span className="zs-muted">{t('{n} answers · {m} min', { n: sorted.length, m: minutes })}</span>
          <div className="zs-prac__chips" role="group" aria-label={t('Exam part')}>
            {['all', '1.1', '1.2', '2', '3'].map((p) => (
              <button
                key={p}
                type="button"
                className="zs-prac__chip is-small"
                aria-pressed={part === p}
                onClick={() => {
                  setPart(p);
                  setShown(PAGE);
                }}
              >
                {p === 'all' ? t('All') : p}
              </button>
            ))}
          </div>
        </div>
        <ol className="zs-res__reclist">
          {list.slice(0, shown).map((a) => (
            <Recording key={a.id} a={a} level={user.level} goal={goal} />
          ))}
        </ol>
        {pair && part === 'all' && <ThenAndNow pair={pair} />}
        {list.length > shown && (
          <button type="button" className="zs-prac__more" onClick={() => setShown(shown + 20)}>
            {t('Show older recordings ({n})', { n: list.length - shown })}
          </button>
        )}
      </section>

      <section className="zs-card zs-res__more" aria-label={t('More')}>
        {[
          ['/progress', 'Calendar and topic scores', 'Every day you practised, every topic'],
          ['/mistakes', 'All my mistakes', 'Fix them out loud'],
          [ZS_PATHS.mock, 'Mock tests', 'Every full test you took'],
        ].map(([to, k, v]) => (
          <Link key={k} to={to} className="zs-res__morelink">
            <span>{t(k)}</span>
            <span className="zs-muted">{t(v)}</span>
            <ZIcon name="chevron-right" size={16} />
          </Link>
        ))}
      </section>
    </div>
  );
}
