import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../../app/state.jsx';
import JoinBar from '../../../shared/components/JoinBar.jsx';
import { PARTS, PART_KEYS } from '../data/parts.js';
import { PART_TOTALS } from '../../../shared/lib/steps.js';
import ProgressRing from '../../../shared/components/ProgressRing.jsx';
import { useMistakes } from '../../progress/components/useMistakes.js';
import { dailyDoneToday, dailyQuestion } from '../lib/daily.js';
import { TopThree, useLeaderboard } from '../../progress/components/Leaderboard.jsx';
import { InstallSteps } from '../../../shared/components/AppSettings.jsx';
import { useInstall } from '../../../shared/lib/pwa.js';
import { useT } from '../../../i18n/index.js';
import Icon from '../../../shared/components/Icon.jsx';

const HIDE_INSTALL = 'su_hide_install';

function InstallBanner() {
  const { state, install } = useInstall();
  const t = useT();
  const [hidden, setHidden] = useState(() => {
    try {
      return localStorage.getItem(HIDE_INSTALL) === '1';
    } catch {
      return false;
    }
  });
  const [steps, setSteps] = useState(false);
  if (hidden || (state !== 'prompt' && state !== 'ios')) return null;
  const hide = () => {
    setHidden(true);
    try {
      localStorage.setItem(HIDE_INSTALL, '1');
    } catch {
      /* ignore */
    }
  };
  return (
    <section className="card side-card install-card">
      <button className="icon-btn install-card__hide" aria-label={t('Hide')} title={t('Hide')} onClick={hide}>
        ✕
      </button>
      <h3>{t('Put Zinapoya on your home screen')}</h3>
      <p className="muted small">{t('Practise in one tap, like a real app.')}</p>
      {steps && <InstallSteps />}
      {state === 'prompt' ? (
        <button className="btn btn--small" onClick={install}>
          {t('Install')}
        </button>
      ) : (
        !steps && (
          <button className="btn btn--small" onClick={() => setSteps(true)}>
            {t('How?')}
          </button>
        )
      )}
    </section>
  );
}

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

const TAB_KEY = 'zp_speak_tab';
const readTab = () => {
  try {
    return localStorage.getItem(TAB_KEY) || 'parts';
  } catch {
    return 'parts';
  }
};

/**
 * Speaking home, built for one clear next step: a single "Start practice" card on top, and everything else
 * (the exam parts, quick sessions, progress) one tap away in tabs, so the page never feels crowded.
 * New tools go into a tab, not onto the main screen.
 */
export default function Home() {
  const { user, profile, stats, attempts } = useApp();
  const weak = PARTS[stats.weakest];
  const mistakes = useMistakes();
  const daily = dailyQuestion();
  const dailyDone = dailyDoneToday(attempts);
  const dailyPart = PARTS[daily.part];
  const board = useLeaderboard();
  const { me } = board;
  const t = useT();
  const [tab, setTabState] = useState(readTab);
  const setTab = (k) => {
    setTabState(k);
    try {
      localStorage.setItem(TAB_KEY, k);
    } catch {
      /* storage blocked */
    }
  };

  // The one next step: today's challenge first; once it is done, the weakest part.
  const next = !dailyDone
    ? {
        to: `/practice/${daily.part}/${daily.id}?daily=1`,
        label: t('Today’s challenge'),
        meta: `${t(dailyPart.name)} · ${t('+20 bonus points')}`,
        text: daily.text,
        color: dailyPart.color,
      }
    : stats.total > 0
      ? {
          to: `/part/${weak.key}`,
          label: t('Practise next'),
          meta: t('It’s your weakest part right now.'),
          text: `${t(weak.name)} — ${t(weak.title)}`,
          color: weak.color,
        }
      : {
          to: `/part/${PART_KEYS[0]}`,
          label: t('Start here'),
          meta: t(PARTS[PART_KEYS[0]].timing),
          text: `${t(PARTS[PART_KEYS[0]].name)} — ${t(PARTS[PART_KEYS[0]].title)}`,
          color: PARTS[PART_KEYS[0]].color,
        };

  const tabs = [
    ['parts', t('Exam parts')],
    ['quick', t('Quick sessions')],
    ...(user ? [['me', t('My progress')]] : []),
  ];
  const shown = tabs.some(([k]) => k === tab) ? tab : 'parts';

  return (
    <div className="sp-home">
      <JoinBar areaId="cefr" />
      <nav className="section-crumbs">
        <Link to="/cefr">CEFR</Link> <span aria-hidden="true">›</span> <span>{t('Speaking')}</span>
      </nav>

      <header className="sp-head">
        <div>
          <h1>{user ? `${t(greeting())}, ${(profile?.name || user.name).split(' ')[0]}` : t('CEFR Multilevel Speaking')}</h1>
          <p className="muted">
            {stats.todayCount === 0 ? t('Ready for today’s speaking practice?') : t('Answers today: {n}. Keep going!', { n: stats.todayCount })}
          </p>
        </div>
        {user && (
          <ul className="sp-stats" aria-label={t('Your numbers')}>
            <li>
              <strong>{stats.streak}</strong>
              <small>{t('day streak')}</small>
            </li>
            <li>
              <strong>{stats.total}</strong>
              <small>{t('answers')}</small>
            </li>
            <li>
              <strong>{stats.minutes}</strong>
              <small>{t('minutes')}</small>
            </li>
          </ul>
        )}
      </header>

      <section className="sp-next" style={{ '--pc': next.color }} aria-label={t('Your next step')}>
        <div className="sp-next__body">
          <small className="sp-next__label">{next.label}</small>
          <p className="sp-next__text">{next.text}</p>
          <small className="muted">{next.meta}</small>
        </div>
        <div className="sp-next__go">
          <Link to={next.to} className="btn btn--big sp-next__btn">
            <Icon name="mic" /> {t('Start practice')}
          </Link>
          {me && me.points > 0 && (
            <small className="muted">
              {t('This week')}: #{me.rank} · {t('{n} pts', { n: me.points })}
            </small>
          )}
        </div>
      </section>

      <div className="sp-tabs" role="tablist" aria-label={t('More ways to practise')}>
        {tabs.map(([k, label]) => (
          <button key={k} type="button" role="tab" aria-selected={shown === k} className={shown === k ? 'is-on' : ''} onClick={() => setTab(k)}>
            {label}
          </button>
        ))}
      </div>

      {shown === 'parts' && (
        <section className="part-grid sp-panel" role="tabpanel">
          {PART_KEYS.map((k) => {
            const p = PARTS[k];
            const st = stats.parts[k];
            return (
              <Link key={k} to={`/part/${k}`} className="part-card" style={{ '--pc': p.color, '--ps': p.soft }}>
                <div className="part-card__top">
                  <h3 style={{ color: p.ink }}>
                    {t(p.name)} · {t(p.title)}
                  </h3>
                  <ProgressRing value={st.unique} max={PART_TOTALS[k]} color={p.color} />
                </div>
                <p>{t(p.what)}</p>
                <div className="part-card__meta">
                  <span>{t(p.timing)}</span>
                  <span>
                    {t('{a}/{b} questions', { a: st.unique, b: PART_TOTALS[k] })}
                    {st.avg !== null && ` · ${t('avg {n}', { n: st.avg })}`}
                  </span>
                </div>
              </Link>
            );
          })}
        </section>
      )}

      {shown === 'quick' && (
        <section className="quick sp-panel" role="tabpanel">
          <Link to="/workout" className="quick__card quick__card--workout">
            <span className="quick__icon">
              <Icon name="timer" />
            </span>
            <div>
              <h3>{t('Daily 10-minute workout')}</h3>
              <p>{t('3 quick questions + one task from your weakest part.')}</p>
            </div>
          </Link>
          <Link to="/mock" className="quick__card quick__card--mock">
            <span className="quick__icon">
              <Icon name="flag" />
            </span>
            <div>
              <h3>{t('Full mock exam')}</h3>
              <p>{t('All four parts, real timing, about 15 minutes.')}</p>
            </div>
          </Link>
          {dailyDone && (
            <Link to={`/practice/${daily.part}/${daily.id}?daily=1`} className="quick__card">
              <span className="quick__icon">
                <Icon name="check" />
              </span>
              <div>
                <h3>{t('Today’s challenge')}</h3>
                <p>{t('done! Try it again any time')}</p>
              </div>
            </Link>
          )}
        </section>
      )}

      {shown === 'me' && user && (
        <section className="sp-me sp-panel" role="tabpanel">
          <TopThree board={board} />
          <div className="sp-me__links">
            {mistakes.ready && mistakes.todo.length > 0 && (
              <Link to="/mistakes" className="card side-card mistakes-card">
                <h3>{t('My mistakes')}</h3>
                <p>
                  {t('Mistakes to review:')} <strong>{mistakes.todo.length}</strong>
                </p>
                <span className="side-card__link">{t('Fix them before the exam!')} →</span>
              </Link>
            )}
            <Link to="/progress" className="card side-card">
              <h3>{t('My progress')}</h3>
              <p className="muted small">{t('Scores by part, your history and recordings.')}</p>
              <span className="side-card__link">{t('Open')} →</span>
            </Link>
          </div>
        </section>
      )}

      <InstallBanner />
    </div>
  );
}
