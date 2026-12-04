// 09 · Progress overview and 17 · My recordings & then vs now ("Your speaking journey").
// Two views in one page: /progress (Overview) and /progress?view=recordings. /history opens the second.
// All numbers come from the student's own saved answers (lib/journey.js).
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useApp } from '../../../app/state.jsx';
import { dateLocale, useT } from '../../../i18n/index.js';
import { api } from '../../../shared/lib/api.js';
import { audioIsFull, downloadRecording, MAX_RECORDINGS } from '../../../shared/lib/recordings.js';
import { useRecordingUrl } from '../../speaking/components/AnswerReview.jsx';
import { AnswerCard } from '../../speaking/components/Results.jsx';
import { TOPICS } from '../../speaking/data/topics.js';
import { answerScore } from '../../speaking/lib/results.js';
import { levelFor } from '../../speaking/lib/scale.js';
import Prisms from '../../speaking/ui/Prisms.jsx';
import SpIcon from '../../speaking/ui/Icon.jsx';
import { Button, IconButton, LevelTag, PartTag } from '../../speaking/ui/controls.jsx';
import { AudioPlayer } from '../../speaking/ui/voice.jsx';
import {
  badges,
  baseQuestionId,
  bestStreak,
  currentScore,
  dailyScores,
  groupNumbers,
  inShort,
  METRICS,
  mockSessions,
  months as monthsOf,
  monthlyTrend,
  nextGoal,
  practiceGrid,
  samePair,
  since,
  topicOfAttempt,
  weakTopics,
  wordStats,
} from '../lib/journey.js';
import './progress.css';

const levelName = (t, id) => (id === 'below' ? t('Below B1') : id);
const clock = (s) => {
  const n = Math.max(0, Math.round(s || 0));
  return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
};
const fmt = (n) => Number(n || 0).toLocaleString('en-US');
// Some browsers have no Uzbek month names (they print "M09"), so Uzbek uses its own.
const UZ_MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr'];
const UZ_SHORT = ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avg', 'sen', 'okt', 'noy', 'dek'];
const isUz = () => dateLocale().startsWith('uz');
const monthName = (key, opts = { month: 'long' }) => {
  const d = new Date(`${key}-15T12:00:00`);
  if (!isUz()) return d.toLocaleDateString(dateLocale(), opts);
  const m = (opts.month === 'short' ? UZ_SHORT : UZ_MONTHS)[d.getMonth()];
  return opts.year ? `${d.getFullYear()} ${m}` : m;
};
const shortDate = (iso) => {
  const d = new Date(iso);
  return isUz() ? `${d.getDate()}-${UZ_SHORT[d.getMonth()]}` : d.toLocaleDateString(dateLocale(), { day: 'numeric', month: 'short' });
};

/* ======================================================================= */
/* Overview (09)                                                            */
/* ======================================================================= */

const RANGE_LABEL = { week: 'this week', month: 'this month', '3m': 'in 3 months' };

function Tile({ label, value, note, tone = 'green' }) {
  return (
    <div className="pg-tile sp-card">
      <span className="pg-tile__label">{label}</span>
      <strong className="pg-tile__value sp-num">{value}</strong>
      {note && <span className={`pg-tile__note is-${tone}`}>{note}</span>}
    </div>
  );
}

function ScoreChart({ points, title, note }) {
  const t = useT();
  const [hover, setHover] = useState(null);
  // A narrower drawing on phones, so the labels stay readable.
  const [narrow, setNarrow] = useState(() => typeof window !== 'undefined' && window.innerWidth < 600);
  useEffect(() => {
    const on = () => setNarrow(window.innerWidth < 600);
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  const W = narrow ? 360 : 720;
  const H = narrow ? 220 : 260;
  const L = 34;
  const R = 16;
  const T = 24;
  const B = 34;
  const lo = Math.max(0, Math.min(30, ...points.map((p) => p.value)) - 5);
  const x = (i) => L + (points.length === 1 ? (W - L - R) / 2 : (i * (W - L - R)) / (points.length - 1));
  const y = (v) => T + ((75 - v) / (75 - lo)) * (H - T - B);
  const line = points.map((p, i) => `${i ? 'L' : 'M'}${x(i)},${y(p.value)}`).join(' ');
  const shown = hover ?? points.length - 1;
  const p = points[shown];
  // Month labels along the bottom (first point of each month).
  const ticks = points.map((q, i) => ({ i, m: q.day.slice(0, 7) })).filter((q, i, all) => i === 0 || q.m !== all[i - 1].m);

  return (
    <section className="pg-card pg-chart sp-card" aria-labelledby="pg-chart-h">
      <div className="pg-card__head">
        <h2 id="pg-chart-h" className="sp-h3">
          {title}
        </h2>
        <span className="pg-muted">{note}</span>
      </div>
      {points.length < 2 ? (
        <p className="pg-empty">{t('Get marks on answers on at least two different days to see your score line here.')}</p>
      ) : (
        <div className="pg-chart__box">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t('Score over time')} onMouseLeave={() => setHover(null)}>
            {[45, 55].map((v) => v > lo && <line key={v} x1={L} x2={W - R} y1={y(v)} y2={y(v)} className="pg-chart__grid" />)}
            <line x1={L} x2={W - R} y1={y(65)} y2={y(65)} className="pg-chart__c1" />
            <path d={`${line} L${x(points.length - 1)},${H - B} L${x(0)},${H - B} Z`} className="pg-chart__area" />
            <path d={line} className="pg-chart__line" />
            {points.map((q, i) => (
              <circle
                key={q.day + i}
                cx={x(i)}
                cy={y(q.value)}
                r={i === shown ? 7 : 4.5}
                className={`pg-chart__dot ${i === shown ? 'is-on' : ''}`}
                tabIndex={0}
                onMouseEnter={() => setHover(i)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
              >
                <title>{`${q.value} / 75 · ${shortDate(`${q.day}T12:00:00`)}`}</title>
              </circle>
            ))}
            {ticks.map((q) => (
              <text key={q.m} x={x(q.i)} y={H - 10} className="pg-chart__tick" textAnchor={q.i === 0 ? 'start' : 'middle'}>
                {monthName(q.m, { month: 'short' })}
              </text>
            ))}
          </svg>
          {p && (
            <span
              className="pg-chart__tip"
              style={{ left: `${(x(shown) / W) * 100}%`, top: `${(y(p.value) / H) * 100}%`, '--shift': x(shown) / W > 0.75 ? '-100%' : x(shown) / W < 0.25 ? '0%' : '-50%' }}
            >
              <b>{p.value} / 75</b> · {p.label}
            </span>
          )}
        </div>
      )}
    </section>
  );
}

function GoalCard({ goal }) {
  const t = useT();
  let body;
  if (!goal) {
    body = <p className="pg-goal__text">{t('Get marks on a few answers and we will set your next level here.')}</p>;
  } else if (goal.done) {
    body = <p className="pg-goal__text">{t('You are at C1, the top level of the exam. Keep practising to stay there.')}</p>;
  } else {
    const pct = Math.round((goal.score / goal.from) * 100);
    body = (
      <>
        <div className="pg-goal__top">
          <span className="pg-goal__badge">
            <svg viewBox="0 0 100 100" aria-hidden="true">
              <polygon points="50,4 96,38 78,94 22,94 4,38" />
            </svg>
            <b>{goal.target}</b>
          </span>
          <div>
            <p className="pg-goal__title">{t('Reach {level}', { level: goal.target })}</p>
            <p className="pg-muted">
              {t('{n} points to go', { n: goal.need })}
              {goal.months ? ` · ${goal.months === 1 ? t('about 1 month at your pace') : t('about {n} months at your pace', { n: goal.months })}` : ''}
            </p>
          </div>
        </div>
        <div className="pg-bar" role="progressbar" aria-valuemin={0} aria-valuemax={goal.from} aria-valuenow={goal.score} aria-label={t('Your score')}>
          <span style={{ width: `${pct}%` }} />
        </div>
        <p className="pg-goal__text">
          {goal.months
            ? t('On track. Keep 4 practice days a week and one mock test every week.')
            : t('Your score is not going up yet. Practise 4 days a week and read the AI feedback on each answer.')}
        </p>
      </>
    );
  }
  return (
    <section className="pg-card pg-goal sp-card" aria-labelledby="pg-goal-h">
      <h2 id="pg-goal-h" className="sp-h3">
        {t('Your goal')}
      </h2>
      {body}
    </section>
  );
}

function PracticeDays({ attempts }) {
  const t = useT();
  const cols = useMemo(() => practiceGrid(attempts, 18), [attempts]);
  const active = cols.flat().filter((d) => d.n > 0).length;
  return (
    <section className="pg-card sp-card" aria-labelledby="pg-days-h">
      <div className="pg-card__head">
        <h2 id="pg-days-h" className="sp-h3">
          {t('Practice days')}
        </h2>
        <span className="pg-muted">{active === 1 ? t('1 day in the last 18 weeks') : t('{n} days in the last 18 weeks', { n: active })}</span>
      </div>
      <div className="pg-heat" role="img" aria-label={active === 1 ? t('1 day in the last 18 weeks') : t('{n} days in the last 18 weeks', { n: active })}>
        {cols.map((col, i) => (
          <div key={i} className="pg-heat__col">
            {col.map((d) => (
              <span
                key={d.key}
                className={`pg-heat__day l${d.level} ${d.future ? 'is-future' : ''}`}
                title={d.future ? '' : `${shortDate(d.date)}: ${t('{n} answers', { n: d.n })}`}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="pg-heat__legend" aria-hidden="true">
        {t('Less')}
        {[0, 1, 2, 3, 4].map((l) => (
          <span key={l} className={`pg-heat__day l${l}`} />
        ))}
        {t('More')}
      </div>
    </section>
  );
}

const SHAPES = { pentagon: '50,4 96,38 78,94 22,94 4,38', triangle: '50,6 96,90 4,90', hexagon: '27,6 73,6 96,50 73,94 27,94 4,50' };

function Badges({ list }) {
  const t = useT();
  return (
    <section className="pg-card sp-card" aria-labelledby="pg-badges-h">
      <div className="pg-card__head">
        <h2 id="pg-badges-h" className="sp-h3">
          {t('Badges')}
        </h2>
        <span className="pg-muted">{t('{a} of {b}', { a: list.filter((b) => b.got).length, b: list.length })}</span>
      </div>
      <ul className="pg-badges">
        {list.map((b) => (
          <li key={b.id} className={`pg-badge pg-tone--${b.tone} ${b.got ? 'is-got' : ''}`}>
            <span className="pg-badge__shape">
              <svg className="pg-badge__poly" viewBox="0 0 100 100" aria-hidden="true">
                <polygon points={SHAPES[b.shape]} />
              </svg>
              {b.got ? <b className={b.shape === 'triangle' ? 'is-low' : ''}>{b.mark}</b> : <SpIcon name="lock" size={16} />}
            </span>
            <span className="pg-badge__name">{t(b.name)}</span>
            <span className="sp-sr">{b.got ? t('Earned') : t('Not yet')}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Topics({ list }) {
  const t = useT();
  return (
    <section className="pg-card sp-card" aria-labelledby="pg-topics-h">
      <h2 id="pg-topics-h" className="sp-h3">
        {t('Topics to work on')}
      </h2>
      <ul className="pg-topics">
        {list.map((tp) => (
          <li key={tp.id}>
            <Link to={`/questions?topic=${tp.id}`} className="pg-topic">
              <span>
                <b>{t(tp.label)}</b>
                <small>{tp.avg !== null ? t('Average {n} / 75', { n: tp.avg }) : tp.count ? t('{n} answers, no marks yet', { n: tp.count }) : t('Not practised yet')}</small>
              </span>
              <span className="pg-topic__go">{t('Practise')} →</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Overview({ range }) {
  const t = useT();
  const { attempts, stats } = useApp();
  const from = since(range);
  const data = useMemo(() => {
    const mocks = mockSessions(attempts);
    const score = currentScore(attempts);
    const daily = dailyScores(attempts, since('3m'));
    const goal = nextGoal(score, monthlyTrend(daily));
    const best = bestStreak(attempts);
    return { mocks, score, goal, best, words: wordStats(attempts, from), badges: badges({ attempts, streak: stats.streak, best, mocks: mocks.length, score }), topics: weakTopics(attempts) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempts, stats.streak, range]);

  const recent = attempts.filter((a) => new Date(a.created_at) >= from);
  const minutesIn = Math.round(recent.reduce((s, a) => s + (a.duration_sec || 0), 0) / 60);
  const mocksIn = data.mocks.filter((m) => new Date(m.date) >= from);
  // The line: mock tests when there are at least two in this range, otherwise each practice day.
  const useMocks = mocksIn.filter((m) => m.score !== null).length >= 2;
  const points = useMocks
    ? mocksIn
        .filter((m) => m.score !== null)
        .map((m) => ({ day: m.date.slice(0, 10), value: m.score, label: t('Mock #{n}', { n: data.mocks.indexOf(m) + 1 }) }))
    : dailyScores(attempts, from).map((d) => ({ ...d, label: `${shortDate(`${d.day}T12:00:00`)} · ${t('{n} answers', { n: d.n })}` }));
  const when = t(RANGE_LABEL[range]);

  return (
    <>
      <div className="pg-tiles">
        <Tile label={t('Mock tests')} value={fmt(data.mocks.length)} note={`+${mocksIn.length} ${when}`} />
        <Tile label={t('Minutes spoken')} value={fmt(stats.minutes)} note={`${fmt(minutesIn)} ${when}`} />
        <Tile label={t('Day streak')} value={fmt(stats.streak)} note={t('Best: {n} days', { n: Math.max(data.best, stats.streak) })} tone="amber" />
        <Tile label={t('Different words used')} value={fmt(data.words.total)} note={t('+{n} new words', { n: fmt(data.words.fresh) })} tone="amber" />
      </div>
      <div className="pg-row pg-row--chart">
        <ScoreChart
          points={points}
          title={useMocks ? t('Mock test score (out of 75)') : t('Your score (out of 75)')}
          note={useMocks ? t('Dashed line: C1 starts at 65') : t('Each dot: one practice day · dashed line: C1 starts at 65')}
        />
        <GoalCard goal={data.goal} />
      </div>
      <div className="pg-row pg-row--days">
        <PracticeDays attempts={attempts} />
        <Badges list={data.badges} />
      </div>
      <Topics list={data.topics} />
    </>
  );
}

/* ======================================================================= */
/* My recordings & then vs now (17)                                         */
/* ======================================================================= */

function PairSide({ kind, attempt, playerRef }) {
  const t = useT();
  const url = useRecordingUrl(attempt);
  const s = answerScore(attempt.scores);
  const text = (attempt.transcript || '').trim();
  return (
    <div className={`pg-side pg-side--${kind}`}>
      <div className="pg-side__head">
        <b>
          {kind === 'then' ? t('THEN') : t('NOW')} · {shortDate(attempt.created_at)}
        </b>
        <span className="pg-muted sp-num">{s !== null ? `${s} / 75 · ${levelName(t, levelFor(s))}` : t('No mark yet')}</span>
      </div>
      {url ? (
        <AudioPlayer src={url} duration={attempt.duration_sec} seed={kind === 'then' ? 5 : 9} bars={44} playerRef={playerRef} label={kind === 'then' ? t('Then') : t('Now')} />
      ) : (
        <p className="pg-muted pg-side__noaudio">{attempt.recording_path ? t('Loading recording…') : t('The recording was removed; the text is kept.')}</p>
      )}
      <p className="pg-side__quote">{text ? `“${text.length > 160 ? `${text.slice(0, 157).trim()}…` : text}”` : t('No transcript')}</p>
    </div>
  );
}

function SamePair({ pair }) {
  const t = useT();
  const thenRef = useRef(null);
  const nowRef = useRef(null);
  const [playing, setPlaying] = useState(false);

  function playBoth() {
    const a = thenRef.current;
    const b = nowRef.current;
    if (!a || !b) return;
    b.pause();
    a.currentTime = 0;
    setPlaying(true);
    const next = () => {
      a.removeEventListener('ended', next);
      b.currentTime = 0;
      b.play().catch(() => {});
      const done = () => {
        setPlaying(false);
        b.removeEventListener('ended', done);
      };
      b.addEventListener('ended', done);
    };
    a.addEventListener('ended', next);
    a.play().catch(() => setPlaying(false));
  }

  const canPlay = pair.then.recording_path && pair.now.recording_path;
  return (
    <div className="pg-pair">
      <div className="pg-pair__head">
        <div>
          <p className="pg-muted">
            {t('Same question, answered twice')} · {t(`Part ${pair.now.part}`)}
          </p>
          <p className="pg-pair__q">“{pair.now.question_text}”</p>
        </div>
        {canPlay && (
          <Button icon="play" onClick={playBoth} disabled={playing}>
            {playing ? t('Playing…') : t('Play both, one after another')}
          </Button>
        )}
      </div>
      <div className="pg-pair__sides">
        <PairSide kind="then" attempt={pair.then} playerRef={thenRef} />
        <PairSide kind="now" attempt={pair.now} playerRef={nowRef} />
      </div>
    </div>
  );
}

function MetricCard({ label, then, now, lowerBetter }) {
  const t = useT();
  const has = then !== null && now !== null;
  const diff = has ? now - then : null;
  const good = diff !== null && (lowerBetter ? diff < 0 : diff > 0);
  const bad = diff !== null && (lowerBetter ? diff > 0 : diff < 0);
  const max = Math.max(then || 0, now || 0, 1);
  return (
    <div className="pg-metric">
      <div className="pg-metric__head">
        <span>{t(label)}</span>
        {diff !== null && diff !== 0 && <b className={good ? 'is-good' : bad ? 'is-bad' : ''}>{diff > 0 ? `+${diff}` : `−${-diff}`}</b>}
      </div>
      {[
        ['then', t('Then'), then],
        ['now', t('Now'), now],
      ].map(([k, name, v]) => (
        <div key={k} className={`pg-metric__row is-${k}`}>
          <span>{name}</span>
          <span className="pg-metric__track">
            <span style={{ width: `${v === null ? 0 : Math.max(4, (v / max) * 100)}%` }} />
          </span>
          <b className="sp-num">{v === null ? '—' : v}</b>
        </div>
      ))}
    </div>
  );
}

function ThenVsNow({ attempts, forced, onClearForced }) {
  const t = useT();
  const list = useMemo(() => monthsOf(attempts), [attempts]);
  const shown = list.slice(0, 4); // now + up to 3 months before
  const now = shown[0];
  const [thenKey, setThenKey] = useState(() => shown[shown.length - 1]?.key);
  useEffect(() => {
    if (!shown.some((m) => m.key === thenKey) || thenKey === now?.key) setThenKey(shown[shown.length - 1]?.key);
  }, [shown, thenKey, now]);

  if (list.length < 2) {
    return (
      <section className="pg-section" aria-labelledby="pg-tvn">
        <h2 id="pg-tvn" className="sp-h2">
          {t('Then vs now')}
        </h2>
        {forced ? (
          <SamePair pair={forced} />
        ) : (
          <p className="pg-empty sp-card">{t('Then vs now starts in your second month of practice. Keep answering, and next month you can hear how far you have come.')}</p>
        )}
      </section>
    );
  }

  const then = shown.find((m) => m.key === thenKey) || shown[shown.length - 1];
  const pair = forced || samePair(attempts, then.key, now.key) || samePair(attempts, then.key, null);
  const a = groupNumbers(then.list);
  const b = groupNumbers(now.list);
  const facts = inShort(a, b);
  const factText = [
    facts.score && t('your score is {n} points higher', { n: facts.score }),
    facts.faster && t('you speak {n}% faster', { n: facts.faster }),
    facts.moreWords && t('you use {n} more different words in an answer', { n: facts.moreWords }),
    facts.fewerFillers && t('you say “umm” {n} times less', { n: facts.fewerFillers }),
  ].filter(Boolean);
  const retry = then.list.find((x) => x.question_id);

  return (
    <section className="pg-section" aria-labelledby="pg-tvn">
      <div className="pg-section__head">
        <h2 id="pg-tvn" className="sp-h2">
          {t('Then vs now')}
        </h2>
        <span className="pg-muted">{t('Pick a month to compare with today')}</span>
      </div>
      <div className="pg-months" role="radiogroup" aria-label={t('Pick a month to compare with today')}>
        {[...shown].reverse().map((m) => {
          const isNow = m.key === now.key;
          const on = m.key === then.key;
          return (
            <button
              key={m.key}
              type="button"
              role={isNow ? undefined : 'radio'}
              aria-checked={isNow ? undefined : on}
              disabled={isNow}
              className={`pg-month ${isNow ? 'is-now' : ''} ${on ? 'is-then' : ''}`}
              onClick={() => {
                setThenKey(m.key);
                onClearForced();
              }}
            >
              <span className="pg-month__name">
                {monthName(m.key)} · {isNow ? t('now') : t('month {n}', { n: m.index })}
              </span>
              <span className="pg-month__score sp-num">
                {m.avg !== null ? (
                  <>
                    {m.avg}
                    <small> / 75</small>
                  </>
                ) : (
                  <small>{t('{n} answers', { n: m.count })}</small>
                )}
              </span>
              {m.level && <LevelTag level={levelName(t, m.level)} now={isNow} />}
            </button>
          );
        })}
      </div>

      <div className="pg-tvn sp-card">
        {pair ? (
          <SamePair pair={pair} />
        ) : (
          <div className="pg-pair pg-pair--none">
            <p>{t('You have not answered a question from {month} again yet. Answer one again to hear yourself then and now.', { month: monthName(then.key) })}</p>
            {retry && (
              <Button kind="secondary" icon="refresh" to={`/practice/${retry.part}/${baseQuestionId(retry.question_id)}`}>
                {t('Answer “{q}” again', { q: retry.question_text.length > 50 ? `${retry.question_text.slice(0, 48)}…` : retry.question_text })}
              </Button>
            )}
          </div>
        )}
        <p className="pg-muted pg-tvn__note">
          {t('Average of all your answers in {a} compared with {b}:', { a: monthName(then.key), b: monthName(now.key) })}
        </p>
        <div className="pg-metrics">
          {METRICS.map(([k, label, lower]) => (
            <MetricCard key={k} label={label} then={a[k]} now={b[k]} lowerBetter={lower} />
          ))}
        </div>
        <p className="pg-short">
          <b>{t('In short:')}</b>{' '}
          {factText.length ? t('since {month}, {facts}.', { month: monthName(then.key), facts: factText.join(', ') }) : t('no big change yet. Keep practising and compare again next month.')}
        </p>
      </div>
    </section>
  );
}

// One shared player for the small play buttons in the list.
function useRowAudio() {
  const audio = useRef(null);
  const [playing, setPlaying] = useState(null);
  useEffect(
    () => () => {
      audio.current?.pause();
    },
    [],
  );
  async function toggle(a) {
    if (playing === a.id) {
      audio.current?.pause();
      setPlaying(null);
      return;
    }
    audio.current?.pause();
    const url = a.localBlob ? URL.createObjectURL(a.localBlob) : await api.getRecordingUrl(a);
    if (!url) return;
    const el = new Audio(url);
    audio.current = el;
    el.onended = () => setPlaying(null);
    el.onpause = () => setPlaying((p) => (p === a.id ? null : p));
    setPlaying(a.id);
    el.play().catch(() => setPlaying(null));
  }
  return { playing, toggle };
}

function RecordingRow({ a, index, open, onOpen, player, onCompare, canCompare }) {
  const t = useT();
  const s = answerScore(a.scores);
  const [saving, setSaving] = useState(false);
  const hasAudio = Boolean(a.recording_path || a.localBlob);

  async function download() {
    setSaving(true);
    try {
      const url = a.localBlob ? URL.createObjectURL(a.localBlob) : await api.getRecordingUrl(a);
      if (url) await downloadRecording(url, a);
    } finally {
      setSaving(false);
    }
  }

  return (
    <li className={`pg-rec ${open ? 'is-open' : ''}`}>
      <div className="pg-rec__row">
        {hasAudio ? (
          <IconButton icon={player.playing === a.id ? 'pause' : 'play'} kind="soft" size={36} round label={player.playing === a.id ? t('Pause') : t('Play recording')} onClick={() => player.toggle(a)} className="pg-rec__play" />
        ) : (
          <span className="pg-rec__play pg-rec__play--none" title={t('Only the text is kept for this answer')}>
            <SpIcon name="pen" size={14} />
          </span>
        )}
        <span className="pg-rec__date">{shortDate(a.created_at)}</span>
        <PartTag part={a.part} />
        <button type="button" className="pg-rec__q" aria-expanded={open} onClick={onOpen}>
          {a.question_text}
        </button>
        <span className="pg-rec__len sp-num">{clock(a.duration_sec)}</span>
        <span className="pg-rec__score sp-num">{s ?? '—'}</span>
        <span className="pg-rec__acts">
          {canCompare && (
            <button type="button" className="pg-rec__cmp" onClick={onCompare}>
              {t('Compare')}
            </button>
          )}
          {hasAudio && <IconButton icon="download" kind="ghost" size={34} label={t('Download recording')} disabled={saving} onClick={download} />}
        </span>
      </div>
      {open && (
        <div className="pg-rec__body">
          <AnswerCard row={a} index={index} n={1} bare />
        </div>
      )}
    </li>
  );
}

function AllRecordings({ attempts, onCompare }) {
  const t = useT();
  const [q, setQ] = useState('');
  const [part, setPart] = useState('all');
  const [topic, setTopic] = useState('all');
  const [openMonth, setOpenMonth] = useState(null);
  const [openRow, setOpenRow] = useState(null);
  const [limit, setLimit] = useState(40);
  const player = useRowAudio();

  const counts = useMemo(() => {
    const c = {};
    for (const a of attempts) c[a.question_id] = (c[a.question_id] || 0) + 1;
    return c;
  }, [attempts]);
  const needle = q.trim().toLowerCase();
  const list = attempts.filter(
    (a) =>
      (part === 'all' || String(a.part) === part) &&
      (topic === 'all' || topicOfAttempt(a) === topic) &&
      (!needle || `${a.question_text} ${a.transcript || ''}`.toLowerCase().includes(needle)),
  );
  const groups = monthsOf(list);
  const seconds = attempts.reduce((s, a) => s + (a.duration_sec || 0), 0);
  const full = audioIsFull(attempts);
  const firstOpen = openMonth ?? groups[0]?.key;

  return (
    <section className="pg-section" aria-labelledby="pg-all">
      <div className="pg-section__head pg-section__head--wrap">
        <div>
          <h2 id="pg-all" className="sp-h2">
            {t('All my recordings')}
          </h2>
          <p className="pg-muted">
            {t('{n} answers', { n: fmt(attempts.length) })} · {t('{h} h {m} min', { h: Math.floor(seconds / 3600), m: Math.round((seconds % 3600) / 60) })} · {t('scores and text kept forever')}
          </p>
        </div>
        <div className="pg-filters">
          <label className="pg-search">
            <SpIcon name="search" size={16} />
            <input type="search" value={q} placeholder={t('Search my answers')} aria-label={t('Search my answers')} onChange={(e) => setQ(e.target.value)} />
          </label>
          <label className="pg-select">
            <span className="sp-sr">{t('Part')}</span>
            <select value={part} onChange={(e) => setPart(e.target.value)}>
              <option value="all">{t('All parts')}</option>
              {['1.1', '1.2', '2', '3'].map((p) => (
                <option key={p} value={p}>
                  {t(`Part ${p}`)}
                </option>
              ))}
            </select>
            <SpIcon name="chevron-down" size={14} />
          </label>
          <label className="pg-select">
            <span className="sp-sr">{t('Topic')}</span>
            <select value={topic} onChange={(e) => setTopic(e.target.value)}>
              <option value="all">{t('All topics')}</option>
              {TOPICS.map((tp) => (
                <option key={tp.id} value={tp.id}>
                  {t(tp.label)}
                </option>
              ))}
            </select>
            <SpIcon name="chevron-down" size={14} />
          </label>
        </div>
      </div>

      <p className={`pg-keep ${full ? 'is-full' : ''}`}>
        <SpIcon name={full ? 'alert' : 'download'} size={16} />
        <span>
          {t('We keep the audio of your {n} newest answers and of your first answer to every question.', { n: MAX_RECORDINGS })}{' '}
          {full ? <b>{t('Your next answer will remove the oldest extra recording. Download the ones you want to keep.')}</b> : t('Download any recording you want to keep forever.')}
        </span>
      </p>

      {attempts.length === 0 ? (
        <div className="pg-empty sp-card">
          <p>{t('No answers yet. Your recordings, transcripts and feedback will appear here.')}</p>
          <Button icon="mic" to="/speaking">
            {t('Start practising')}
          </Button>
        </div>
      ) : groups.length === 0 ? (
        <p className="pg-empty sp-card">{t('Nothing matches these filters.')}</p>
      ) : (
        <div className="pg-recs sp-card">
          {groups.map((g) => {
            const open = g.key === firstOpen;
            return (
              <div key={g.key} className={`pg-mon ${open ? 'is-open' : ''}`}>
                <button type="button" className="pg-mon__head" aria-expanded={open} onClick={() => setOpenMonth(open ? '' : g.key)}>
                  <b>{monthName(g.key, { month: 'long', year: 'numeric' })}</b>
                  <span className="pg-muted">
                    {t('{n} answers', { n: g.count })}
                    {g.avg !== null && ` · ${t('average {n}', { n: g.avg })}`}
                  </span>
                  <SpIcon name="chevron-down" size={18} />
                </button>
                {open && (
                  <>
                    <ul className="pg-rec-list">
                      {g.list.slice(0, limit).map((a, i) => (
                        <RecordingRow
                          key={a.id}
                          a={a}
                          index={i}
                          open={openRow === a.id}
                          onOpen={() => setOpenRow(openRow === a.id ? null : a.id)}
                          player={player}
                          canCompare={counts[a.question_id] > 1}
                          onCompare={() => onCompare(a)}
                        />
                      ))}
                    </ul>
                    {g.list.length > limit && (
                      <button type="button" className="pg-more" onClick={() => setLimit(limit + 40)}>
                        {t('Show older answers')}
                      </button>
                    )}
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

function Recordings() {
  const { attempts, attemptsReady } = useApp();
  const [forced, setForced] = useState(null);
  const topRef = useRef(null);
  const sorted = useMemo(() => [...attempts].sort((x, y) => (x.created_at < y.created_at ? 1 : -1)), [attempts]);

  // "Compare" on a row: this answer against the first answer to the same question.
  function compare(a) {
    const same = sorted.filter((x) => x.question_id === a.question_id);
    const first = same[same.length - 1];
    const other = first.id === a.id ? same[0] : a;
    const [then, now] = first.created_at <= other.created_at ? [first, other] : [other, first];
    setForced({ then, now });
    topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  if (!attemptsReady) return <div className="pg-skeleton sp-card" aria-hidden="true" />;
  return (
    <>
      <div ref={topRef} className="pg-anchor" />
      <ThenVsNow attempts={sorted} forced={forced} onClearForced={() => setForced(null)} />
      <AllRecordings attempts={sorted} onCompare={compare} />
    </>
  );
}

/* ======================================================================= */

export default function Progress() {
  const t = useT();
  const [params, setParams] = useSearchParams();
  const view = params.get('view') === 'recordings' ? 'recordings' : 'overview';
  const [range, setRange] = useState('3m');
  const setView = (v) => setParams(v === 'recordings' ? { view: 'recordings' } : {}, { replace: true });

  return (
    <div className="pg">
      <Prisms set="quiet" />
      {view === 'overview' && (
        <div className="pg-range">
          <span className="pg-muted">{t('Showing')}</span>
          <div className="pg-seg" role="radiogroup" aria-label={t('Showing')}>
            {[
              ['week', 'Week'],
              ['month', 'Month'],
              ['3m', '3 months'],
            ].map(([id, label]) => (
              <button key={id} type="button" role="radio" aria-checked={range === id} className={range === id ? 'is-on' : ''} onClick={() => setRange(id)}>
                {t(label)}
              </button>
            ))}
          </div>
        </div>
      )}
      <header className="pg-head">
        <h1 className="sp-h1">{t('Your speaking journey')}</h1>
        <p className="pg-muted">{view === 'overview' ? t('Every answer you record moves this page.') : t('Every answer you record is kept, so you can hear how far you have come.')}</p>
        <div className="pg-seg pg-seg--views" role="tablist">
          <button type="button" role="tab" aria-selected={view === 'overview'} className={view === 'overview' ? 'is-on' : ''} onClick={() => setView('overview')}>
            {t('Overview')}
          </button>
          <button type="button" role="tab" aria-selected={view === 'recordings'} className={view === 'recordings' ? 'is-on' : ''} onClick={() => setView('recordings')}>
            {t('My recordings & then vs now')}
          </button>
        </div>
        {/* Phones have no Leaderboard tab (guide 9): it lives here. */}
        <div className="pg-phone-links">
          <Link to="/leaderboard">
            <SpIcon name="podium" size={16} /> {t('Leaderboard')}
          </Link>
          <Link to="/mistakes">
            <SpIcon name="target" size={16} /> {t('My mistakes')}
          </Link>
        </div>
      </header>
      {view === 'overview' ? <Overview range={range} /> : <Recordings />}
    </div>
  );
}
