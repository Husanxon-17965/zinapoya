// 14 · Leaderboard. One board for every Zinapoya learner (no centre / friends split, by the owner's choice).
// Weekly race: points reset on Monday 00:00 Tashkent time. Rows come from speaking_leaderboard()
// (supabase/migrations/13_speaking_leaderboard.sql) or, in the demo, from lib/board.js.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../../app/state.jsx';
import { useT } from '../../../i18n/index.js';
import { api } from '../../../shared/lib/api.js';
import { mockExamSteps } from '../../../shared/lib/steps.js';
import Prisms from '../../speaking/ui/Prisms.jsx';
import SpIcon from '../../speaking/ui/Icon.jsx';
import { Button } from '../../speaking/ui/controls.jsx';
import { levelOf, moveOf, timeLeft, weeklyGoal } from '../lib/board.js';
import '../leaderboard.css';

const PERIODS = [
  ['week', 'This week'],
  ['last', 'Last week'],
  ['all', 'All time'],
];

// XP of one full mock test (every answer gives 10, Part 2 and 3 give 5 more).
const MOCK_XP = mockExamSteps().reduce((s, st) => s + 10 + (st.part === '2' || st.part === '3' ? 5 : 0), 0);

const TONES = ['peach', 'amber', 'coral', 'rose'];
const toneOf = (name) => TONES[[...(name || '?')].reduce((s, c) => s + c.charCodeAt(0), 0) % TONES.length];
const xp = (n) => n.toLocaleString('en-US');

function useBoard(period) {
  const { attempts, gameScores } = useApp();
  const [state, setState] = useState({ rows: null, full: true, error: '' });
  useEffect(() => {
    let live = true;
    setState((s) => ({ ...s, rows: null, error: '' }));
    api
      .speakingLeaderboard(period)
      .then((r) => live && setState({ rows: r.rows, full: r.full, error: '' }))
      .catch((e) => live && setState({ rows: [], full: true, error: e.message || 'error' }));
    return () => {
      live = false;
    };
  }, [period, attempts.length, gameScores.length]);
  return state;
}

function Face({ r, size = 44, shape = 'circle' }) {
  const letter = (r.name?.trim()[0] || '?').toUpperCase();
  return (
    <span className={`lb-face lb-face--${shape} ${r.is_me ? 'lb-face--me' : `lb-tone--${toneOf(r.name)}`}`} style={{ width: size, height: size, fontSize: size * 0.4 }} aria-hidden="true">
      {r.avatar_url ? <img src={r.avatar_url} alt="" referrerPolicy="no-referrer" /> : letter}
    </span>
  );
}

function Meta({ r }) {
  const t = useT();
  const lv = levelOf(r.level_sum);
  const bits = [];
  if (lv) bits.push(lv.level === 'below' ? t('Below B1') : lv.level);
  if (r.streak > 0) bits.push(t('{n}-day streak', { n: r.streak }));
  return bits.length ? <small className="lb-meta">{bits.join(' · ')}</small> : null;
}

function Move({ r }) {
  const t = useT();
  const m = moveOf(r);
  if (m === null || m === 0) {
    return (
      <span className="lb-move" title={t('Same place as yesterday')}>
        —
      </span>
    );
  }
  return (
    <span className={`lb-move ${m > 0 ? 'is-up' : 'is-down'}`} title={m > 0 ? t('Up {n} since yesterday', { n: m }) : t('Down {n} since yesterday', { n: -m })}>
      <span aria-hidden="true">{m > 0 ? '▲' : '▼'}</span> {Math.abs(m)}
      <span className="sp-sr">{m > 0 ? t('Up {n} since yesterday', { n: m }) : t('Down {n} since yesterday', { n: -m })}</span>
    </span>
  );
}

function Podium({ top, full }) {
  const t = useT();
  // 2nd, 1st, 3rd from left to right, like a real podium.
  const order = [1, 0, 2];
  return (
    <ol className="lb-podium" aria-label={t('Top 3')}>
      {order.map((i) => {
        const r = top[i];
        const place = i + 1;
        return (
          <li key={place} className={`lb-step lb-step--${place} ${r?.is_me ? 'is-me' : ''}`} style={{ order: i === 1 ? 0 : i === 0 ? 1 : 2 }}>
            <div className="lb-step__who">
              {r ? (
                <>
                  <span className="lb-step__float">
                    <Face r={r} size={place === 1 ? 84 : 76} shape="pentagon" />
                  </span>
                  <strong>{r.is_me ? t('You') : r.name}</strong>
                  <small>
                    {xp(r.points)} XP
                    {full && levelOf(r.level_sum) && ` · ${levelOf(r.level_sum).level === 'below' ? t('Below B1') : levelOf(r.level_sum).level}`}
                  </small>
                </>
              ) : (
                <>
                  <span className="lb-step__float">
                    <span className="lb-face lb-face--pentagon lb-face--empty" style={{ width: 76, height: 76, fontSize: 30 }} aria-hidden="true">
                      ?
                    </span>
                  </span>
                  <strong className="lb-free">{t('Free place')}</strong>
                  <small>{t('Could be you')}</small>
                </>
              )}
            </div>
            <div className="lb-step__block">
              <span className="sp-num">{r ? r.rank : place}</span>
              <span className="sp-sr">{t('Place {n}', { n: r ? r.rank : place })}</span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function Row({ r, full }) {
  const t = useT();
  return (
    <li className={`lb-row ${r.is_me ? 'is-me' : ''}`}>
      <span className="lb-row__rank sp-num">{r.rank}</span>
      <Face r={r} />
      <span className="lb-row__name">
        <strong>{r.is_me ? t('You') : r.name}</strong>
        {full && <Meta r={r} />}
      </span>
      {full && <Move r={r} />}
      <span className="lb-row__xp sp-num">{xp(r.points)} XP</span>
    </li>
  );
}

function EarnCard() {
  const t = useT();
  const items = [
    [t('Answer a question'), '+10'],
    [t('Part 2 or Part 3 answer'), '+15'],
    [t('Daily challenge (once a day)'), '+20'],
    [t('Games: every 10 points'), '+1'],
    [t('Full mock test'), `+${MOCK_XP}`],
  ];
  return (
    <section className="lb-card sp-card" aria-labelledby="lb-earn">
      <h2 id="lb-earn" className="sp-h3">
        {t('How to earn XP')}
      </h2>
      <ul className="lb-earn">
        {items.map(([label, n]) => (
          <li key={label}>
            <span>{label}</span>
            <strong className="sp-num">{n}</strong>
          </li>
        ))}
      </ul>
    </section>
  );
}

function GoalCard({ rows }) {
  const t = useT();
  const goal = weeklyGoal(rows);
  const me = rows.find((r) => r.is_me);
  let title;
  let pct = 0;
  if (goal.kind === 'start') {
    title = t('Answer one question to get on the board this week.');
  } else if (goal.kind === 'lead') {
    title = goal.ahead > 0 ? t('You are #1! You are {n} XP ahead. Keep your lead.', { n: xp(goal.ahead) }) : t('You are #1! Keep practising to stay there.');
    pct = 100;
  } else {
    const target = goal.target === 1 ? t('first place') : t('the top {n}', { n: goal.target });
    title = t('Reach {target}: you need {n} XP more.', { target, n: xp(goal.need) });
    pct = Math.round((me.points / (me.points + goal.need)) * 100);
  }
  return (
    <section className="lb-card lb-goal sp-card" aria-labelledby="lb-goal">
      <p id="lb-goal" className="lb-kicker">
        {t('Your goal this week')}
      </p>
      <p className="lb-goal__title">{title}</p>
      <div className="lb-bar" aria-hidden="true">
        <span style={{ width: `${pct}%` }} />
      </div>
      <Link className="lb-goal__link" to="/mock">
        {t('One mock test = +{n} XP', { n: MOCK_XP })} →
      </Link>
    </section>
  );
}

export default function Leaderboard() {
  const t = useT();
  const [period, setPeriod] = useState('week');
  const { rows, full, error } = useBoard(period);
  const ranked = (rows || []).filter((r) => r.points > 0);
  const top = ranked.slice(0, 3);
  const rest = ranked.slice(3, 10);
  const me = (rows || []).find((r) => r.is_me);
  const meBelow = me && !ranked.slice(0, 10).some((r) => r.is_me);
  const players = rows?.[0]?.players ?? ranked.length;
  const left = timeLeft();

  return (
    <div className="lb">
      <Prisms set="quiet" />
      <header className="lb-head">
        <div>
          <h1 className="sp-h1">{t('Leaderboard')}</h1>
          <p className="lb-muted">
            {t('All Zinapoya learners')}
            {rows && full && ` · ${period !== 'week' ? t('{n} with points', { n: players }) : t('{n} practising', { n: players })}`}
          </p>
        </div>
        <label className="lb-period">
          <span className="sp-sr">{t('Period')}</span>
          <select value={period} onChange={(e) => setPeriod(e.target.value)}>
            {PERIODS.map(([id, label]) => (
              <option key={id} value={id} disabled={!full && id !== 'week'}>
                {t(label)}
              </option>
            ))}
          </select>
          <SpIcon name="chevron-down" size={16} />
        </label>
      </header>

      <div className="lb-race" role="note">
        <svg className="lb-race__prism" viewBox="0 0 100 100" aria-hidden="true">
          <polygon points="50,4 96,38 78,94 22,94 4,38" />
        </svg>
        <p>
          {period === 'week' ? (
            <>
              <strong>{t('Weekly race.')}</strong> {t('Everyone starts from 0 on Monday. Practise more than the others to climb.')}
            </>
          ) : period === 'last' ? (
            <>
              <strong>{t('Last week’s final places.')}</strong> {t('These points are closed. A new race is on now.')}
            </>
          ) : (
            <>
              <strong>{t('All time.')}</strong> {t('Every point since you joined.')}
            </>
          )}
        </p>
        {period === 'week' && <span className="lb-race__left">{t('Ends in {d} days {h} h', { d: left.days, h: left.hours })}</span>}
      </div>

      <div className="lb-grid">
        <div className="lb-main">
          {error ? (
            <p className="lb-empty sp-card">{t('The leaderboard is not available right now.')}</p>
          ) : !rows ? (
            <div className="lb-skeleton sp-card" aria-label={t('Loading…')} />
          ) : ranked.length === 0 ? (
            <div className="lb-empty sp-card">
              <p>{period === 'last' ? t('Nobody earned points last week.') : t('No points yet this week. Be the first!')}</p>
              <Button icon="mic" to="/speaking">
                {t('Answer a question')}
              </Button>
            </div>
          ) : (
            <>
              <Podium top={top} full={full} />
              {(rest.length > 0 || meBelow) && (
                <ol className="lb-list sp-card" start={4}>
                  {rest.map((r, i) => (
                    <Row key={`${r.rank}-${r.name}-${i}`} r={r} full={full} />
                  ))}
                  {meBelow && (
                    <>
                      {rest.length > 0 && (
                        <li className="lb-gap" aria-hidden="true">
                          ···
                        </li>
                      )}
                      <Row r={me} full={full} />
                    </>
                  )}
                </ol>
              )}
              {!full && <p className="lb-muted lb-note">{t('Streaks, levels and moves will appear here soon.')}</p>}
            </>
          )}
        </div>
        <aside className="lb-side">
          <EarnCard />
          {period === 'week' && rows && <GoalCard rows={rows} />}
        </aside>
      </div>
    </div>
  );
}
