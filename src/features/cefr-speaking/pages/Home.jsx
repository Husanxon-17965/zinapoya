// S04 Home: the staircase and the one next step (spec S04). One main button: "Start step".
import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useT } from '../../../i18n/index.js';
import { useApp } from '../../../app/state.jsx';
import { levelUp, update, useStair, useWordsToday } from '../lib/store.js';
import { LEVEL_IDS } from '../lib/levels.js';
import StairHero from '../ui/StairHero.jsx';
import NextStepCard from '../ui/NextStepCard.jsx';
import { MOCK_ROUTES, MOCK_TODAY } from '../data/mock.js';
import { ZS_PATHS } from '../routes.js';
import './home.css';

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

// Part 1 coral · Part 2 amber · Part 3 teal (spec 1.1). Raw colours fill the mini stairs.
const PART_LOOK = {
  1: { tag: 'zs-part--1', fill: '#FF8A78' },
  2: { tag: 'zs-part--2', fill: '#FFC928' },
  3: { tag: 'zs-part--3', fill: '#2DD4BF' },
};

function TodayStrip() {
  const t = useT();
  const words = useWordsToday();
  const doneNow = { ...MOCK_TODAY, words: words.total > 0 && words.left === 0 };
  const items = [
    ['step', '1 step', 'coral'],
    ['game', '1 game', 'plain'],
    ['words', '5 words', 'teal'],
  ];
  return (
    <div className="zs-today" aria-label={t('Today')}>
      <span className="zs-muted">{t('Today')}</span>
      {items.map(([id, label, tone]) => {
        const done = doneNow[id];
        return (
          <span key={id} className={`zs-today__item is-${done ? 'teal' : tone}`}>
            <span aria-hidden="true">{done ? '✓' : '○'}</span> {t(label)}
            <span className="zs-sr">{done ? t('done') : t('not done yet')}</span>
          </span>
        );
      })}
    </div>
  );
}

function RouteCard({ route }) {
  const t = useT();
  const look = PART_LOOK[route.part];
  return (
    <Link to={`${ZS_PATHS.practice}?part=${route.part}`} className="zs-route zs-card">
      <div className="zs-route__head">
        <span className={`zs-part ${look.tag}`}>{t('Part {n}', { n: route.part })}</span>
        <span className="zs-route__name">{t(route.name)}</span>
        <span className="zs-route__count">{t('{n} of {total}', { n: route.done, total: route.total })}</span>
      </div>
      <div className="zs-route__stairs" aria-hidden="true">
        {Array.from({ length: route.total }, (_, i) => (
          <span
            key={i}
            className={i < route.done ? 'is-done' : i === route.done ? 'is-now' : ''}
            style={{ height: `${18 + i * (58 / route.total)}px`, '--fill': look.fill }}
          />
        ))}
      </div>
      <div className="zs-route__foot">
        <span className="zs-muted">{t('Next:')}</span>
        <b>{t(route.next)}</b>
        <span className="zs-route__open">{t('Open')} →</span>
      </div>
    </Link>
  );
}

/** S01 First visit (no level yet): the staircase, one title, and "Find my level". No sign-up needed: a name is enough. */
function FirstVisit({ knownName }) {
  const t = useT();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  function go(e) {
    e.preventDefault();
    if (!knownName && name.trim()) update((s) => ({ ...s, user: { ...s.user, name: name.trim().slice(0, 40) } }));
    navigate(ZS_PATHS.check);
  }
  return (
    <div className="zs-page zs-home zs-first">
      <section className="zs-first__hero">
        <div className="zs-first__text">
          <span className="zs-label">{t('CEFR Multilevel · Speaking')}</span>
          <h1 className="zs-first__title">{t('Speak better, one step at a time')}</h1>
          <p className="zs-soft">{t('First we find your level: 4 quick questions and 2 short answers. Then you get your own stair of 24 steps up to your goal.')}</p>
          <form className="zs-first__form" onSubmit={go}>
            {knownName ? (
              <p className="zs-first__hi">{t('Hi, {name}!', { name: knownName })}</p>
            ) : (
              <label className="zs-first__name">
                <span>{t('Your name')}</span>
                <input value={name} maxLength={40} autoComplete="given-name" placeholder={t('e.g. Aziza')} onChange={(e) => setName(e.target.value)} />
              </label>
            )}
            <button type="submit" className="zs-btn zs-btn--primary zs-first__go">
              {t('Find my level')}
              <small>{t('about 2 minutes')}</small>
            </button>
          </form>
        </div>
        <div className="zs-first__stair">
          <StairHero level={null} goal={null} score={0} />
        </div>
      </section>
      <ul className="zs-first__how">
        <li>
          <b>1</b> {t('Find your level')}
        </li>
        <li>
          <b>2</b> {t('Climb one step a day: words, real exam questions, games')}
        </li>
        <li>
          <b>3</b> {t('Take a mock test and move up a level')}
        </li>
      </ul>
    </div>
  );
}

export default function Home() {
  const t = useT();
  const { user: account, profile } = useApp();
  const { user, stair, summary, counts } = useStair();
  const words = useWordsToday();
  const [params, setParams] = useSearchParams();
  // Coming from a passed stair test (S08 "Start my B2 → C1 stair"): move up a level, once.
  useEffect(() => {
    const to = params.get('levelup');
    if (!to) return;
    if (LEVEL_IDS.includes(to) && user.level !== to) levelUp(to);
    setParams({}, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const name = (profile?.name || account?.name || user.name || '').split(' ')[0];

  if (!user.checkedAt) return <FirstVisit knownName={(profile?.name || account?.name || '').split(' ')[0]} />;

  const extras = [
    { k: 'Mock test', title: 'Full exam, {n} minutes', vars: { n: counts.mockMinutes }, meta: 'Moves your “You” marker', tone: 'amber', to: ZS_PATHS.mock },
    { k: 'Today’s words', title: '{n} words', vars: { n: words.total }, meta: words.left ? '{n} left' : 'Done for today ✓', metaVars: { n: words.left }, tone: 'violet', to: ZS_PATHS.shelf('today') },
    { k: 'Game of the day', title: 'Penalty Shootout', meta: 'Practise vs bot · 2 min', tone: 'teal', to: `${ZS_PATHS.games}/penalty` },
  ];

  return (
    <div className="zs-page zs-home">
      <header className="zs-home__head">
        <div>
          <p className="zs-muted zs-home__hello">{name ? `${t(greeting())}, ${name}` : t(greeting())}</p>
          <h1 className="zs-title">{t('One step today.')}</h1>
        </div>
        <TodayStrip />
      </header>

      <section className="zs-home__hero" aria-label={t('Your level staircase and next step')}>
        <div className="zs-home__rings" aria-hidden="true" />
        <div className="zs-home__stair">
          <StairHero level={user.level} goal={user.goal} score={user.score} />
        </div>
        <div className="zs-home__next">
          <NextStepCard stair={stair} summary={summary} />
        </div>
      </section>

      <section className="zs-home__routes" aria-labelledby="zs-routes-h">
        <div className="zs-home__section-head">
          <h2 id="zs-routes-h" className="zs-section-title">
            {t('Your three routes')}
          </h2>
          <span className="zs-muted">{t('Each part has its own steps. Pass one to open the next.')}</span>
        </div>
        <div className="zs-home__route-grid">
          {MOCK_ROUTES.map((r) => (
            <RouteCard key={r.part} route={r} />
          ))}
        </div>
      </section>

      <section className="zs-home__extras" aria-label={t('Quick extras')}>
        {extras.map((e) => (
          <Link key={e.k} to={e.to} className="zs-extra">
            <span className={`zs-label zs-extra__k is-${e.tone}`}>{t(e.k)}</span>
            <span className="zs-extra__t">{t(e.title, e.vars)}</span>
            <span className="zs-extra__m">{t(e.meta, e.metaVars)}</span>
          </Link>
        ))}
      </section>
    </div>
  );
}
