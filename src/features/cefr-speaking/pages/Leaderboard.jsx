// S21 Leaderboard (spec S21): tabs League · Friends · My class, a list of rows (🥇🥈🥉 for the top 3,
// initials, name, level chip, weekly XP), the student's row lit, a line under the top 5. Right side:
// "You this week" with one main button "Do my next step", How to earn XP, Join your class.
// League = the site's real weekly board; Friends and My class = samples for now (lib/board.js).
import { useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { useT } from '../../../i18n/index.js';
import { useApp } from '../../../app/state.jsx';
import { timeLeft } from '../../leaderboard/lib/board.js';
import { LEAGUE_RULE, SAMPLE_CLASS, SAMPLE_FRIENDS, XP_RULES, cleanCode, meSummary, ordinal, sampleBoard } from '../lib/board.js';
import { loadLeague, useLeague } from '../lib/league.js';
import { LEVEL_COLOURS } from '../lib/levels.js';
import { update, useStair } from '../lib/store.js';
import { ZS_PATHS } from '../routes.js';
import './leaderboard.css';

const TABS = [
  ['league', 'League'],
  ['friends', 'Friends'],
  ['class', 'My class'],
];
const AVATAR = ['#FF9F90', '#B9B0FF', '#7CC3EA', '#5EEAD4', '#FFC928', '#F7B538'];
const MEDALS = ['🥇', '🥈', '🥉'];

function Rows({ rows, line }) {
  const t = useT();
  const out = [];
  rows.forEach((r, i) => {
    const prev = rows[i - 1];
    if (prev && r.rank > prev.rank + 1) {
      out.push(
        <li key={`gap-${r.rank}`} className="zs-lb__gap" aria-hidden="true">
          ⋯
        </li>,
      );
    }
    out.push(
      <li key={`${r.rank}-${r.name}-${i}`} className={`zs-lb__row ${r.me ? 'is-me' : ''}`}>
        <span className="zs-lb__rank">
          {r.rank <= 3 ? <span aria-hidden="true">{MEDALS[r.rank - 1]}</span> : r.rank}
          {r.rank <= 3 && <span className="zs-sr">{t('Place {n}', { n: r.rank })}</span>}
        </span>
        <span className="zs-lb__face" style={{ background: AVATAR[i % AVATAR.length] }} aria-hidden="true">
          {r.avatar ? <img src={r.avatar} alt="" referrerPolicy="no-referrer" loading="lazy" /> : r.initials}
        </span>
        <span className="zs-lb__name">{r.name}</span>
        {r.level && (
          <span className="zs-lb__level" style={{ background: LEVEL_COLOURS[r.level] }}>
            {r.level}
          </span>
        )}
        <span className="zs-lb__xp">
          {r.xp.toLocaleString('en-US')}
          <small> XP</small>
        </span>
      </li>,
    );
    if (line && r.rank <= 5 && rows[i + 1] && rows[i + 1].rank > 5) {
      out.push(
        <li key="line" className="zs-lb__line" aria-hidden="true">
          <span />
          {t(line)}
          <span />
        </li>,
      );
    }
  });
  return <ol className="zs-lb__list zs-card">{out}</ol>;
}

function JoinClass({ code }) {
  const t = useT();
  const [text, setText] = useState('');
  const [msg, setMsg] = useState('');
  const [editing, setEditing] = useState(!code);

  function join(e) {
    e.preventDefault();
    const c = cleanCode(text);
    if (!c) {
      setMsg(t('A class code has 6 letters or numbers, like ZP4K7Q.'));
      return;
    }
    update((s) => ({ ...s, user: { ...s.user, classCode: c } }));
    setMsg('');
    setText('');
    setEditing(false);
  }

  return (
    <div className="zs-card zs-lb__box">
      <h2>{t('Join your class')}</h2>
      {editing ? (
        <form onSubmit={join}>
          <p className="zs-muted">{t('Your teacher gives you a 6-letter code.')}</p>
          <div className="zs-lb__join">
            <input
              aria-label={t('Class code')}
              placeholder={t('e.g. {c}', { c: 'ZP4K7Q' })}
              value={text}
              maxLength={8}
              autoCapitalize="characters"
              autoComplete="off"
              onChange={(e) => setText(e.target.value)}
              aria-invalid={!!msg}
              aria-describedby={msg ? 'zs-join-msg' : undefined}
            />
            <button type="submit" className="zs-lb__joinbtn">
              {t('Join')}
            </button>
          </div>
          {msg && (
            <p id="zs-join-msg" className="zs-lb__msg" role="alert">
              {msg}
            </p>
          )}
        </form>
      ) : (
        <>
          <p className="zs-soft">
            {t('Your class code:')} <b className="zs-lb__code">{code}</b>
          </p>
          <p className="zs-muted">{t('Your class board shows sample rows until classes are connected to the site.')}</p>
          <button type="button" className="zs-btn zs-btn--secondary" onClick={() => setEditing(true)}>
            {t('Change code')}
          </button>
        </>
      )}
    </div>
  );
}

export default function Leaderboard() {
  const t = useT();
  const { user: account, profile } = useApp();
  const { user, summary } = useStair();
  const [params, setParams] = useSearchParams();
  const tab = TABS.some(([id]) => id === params.get('tab')) ? params.get('tab') : 'league';
  const league = useLeague(!!account);
  const { pathname, search } = useLocation();
  const next = encodeURIComponent(pathname + search);
  const left = timeLeft();
  const first = (profile?.name || account?.name || user.name || '').split(' ')[0];
  const you = { name: first ? `${t('You')} · ${first}` : t('You'), level: user.level, xp: user.xpWeek || 0 };

  const rows =
    tab === 'league'
      ? league.rows.map((r) => (r.me ? { ...r, name: first ? `${t('You')} · ${first}` : t('You') } : r))
      : tab === 'friends'
        ? sampleBoard(SAMPLE_FRIENDS, you)
        : user.classCode
          ? sampleBoard(SAMPLE_CLASS, you)
          : [];
  const me = meSummary(rows, 10);
  const weekEnds = left.days > 0 ? t('week ends in {n} days', { n: left.days }) : t('week ends in {n} hours', { n: left.hours });
  const sub =
    tab === 'league'
      ? `${t('All Zinapoya learners')} · ${weekEnds}`
      : tab === 'friends'
        ? `${t('You and {n} friends', { n: SAMPLE_FRIENDS.length })} · ${t('this week')}`
        : user.classCode
          ? `${t('Class {c}', { c: user.classCode })} · ${t('this week')}`
          : t('Join your class with your teacher’s code');
  const step = summary.current;
  const nextTo = step ? (step.warmup ? `${ZS_PATHS.step(step.id)}/warmup` : ZS_PATHS.step(step.id)) : ZS_PATHS.stair;

  return (
    <div className="zs-page zs-lb">
      <section className="zs-lb__main">
        <div className="zs-lb__head">
          <div>
            <h1 className="zs-title">{t('Leaderboard')}</h1>
            <p className="zs-muted">{sub}</p>
          </div>
          <div className="zs-lb__tabs" role="tablist" aria-label={t('Board')}>
            {TABS.map(([id, label]) => (
              <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setParams(id === 'league' ? {} : { tab: id }, { replace: true })}>
                {t(label)}
              </button>
            ))}
          </div>
        </div>

        {tab !== 'league' && rows.length > 0 && (
          <p className="zs-sample">
            {tab === 'friends'
              ? t('Sample board: friends are not connected to the site yet. Your own XP is real.')
              : t('Sample board: classes are not connected to the site yet. Your own XP is real.')}
          </p>
        )}

        <div role="tabpanel" aria-label={t(TABS.find(([id]) => id === tab)[1])}>
          {tab === 'league' && league.status === 'signed-out' && (
            <div className="zs-card zs-lb__state">
              <p>{t('Log in to see the League: every Zinapoya learner’s points this week.')}</p>
              <div className="zs-lb__signin">
                <Link to={`/login?next=${next}`} className="zs-btn zs-btn--primary">
                  {t('Log in')}
                </Link>
                <Link to={`/signup?next=${next}`} className="zs-btn zs-btn--secondary">
                  {t('Create a free account')}
                </Link>
              </div>
            </div>
          )}
          {tab === 'league' && (league.status === 'idle' || league.status === 'loading') && <p className="zs-card zs-lb__state">{t('Loading the board…')}</p>}
          {tab === 'league' && league.status === 'error' && (
            <div className="zs-card zs-lb__state">
              <p>{t('The board did not load. Check your internet and try again.')}</p>
              <button type="button" className="zs-btn zs-btn--secondary" onClick={() => loadLeague(true)}>
                {t('Try again')}
              </button>
            </div>
          )}
          {tab === 'league' && league.status === 'ok' && !rows.length && <p className="zs-card zs-lb__state">{t('No answers yet this week. The first one puts you at the top.')}</p>}
          {tab === 'class' && !user.classCode && <p className="zs-card zs-lb__state">{t('Enter the 6-letter code from your teacher under “Join your class”, and your class board opens here.')}</p>}
          {rows.length > 0 && <Rows rows={rows} line={tab === 'league' ? 'TOP 5 ABOVE' : null} />}
        </div>
      </section>

      <aside className="zs-lb__side">
        <div className="zs-card zs-lb__you">
          <span className="zs-muted">{t('You this week')}</span>
          {me ? (
            <>
              <div className="zs-lb__you-top">
                <strong>{ordinal(me.rank)}</strong>
                <span>{me.xp.toLocaleString('en-US')} XP</span>
              </div>
              <p className="zs-lb__you-need">
                {me.top
                  ? t('You are first. Keep your lead!')
                  : tab === 'league'
                    ? t('{n} XP to move up. That is about {s} answers.', { n: me.need, s: me.steps })
                    : t('{n} XP to move up. That is {s} steps.', { n: me.need, s: me.steps })}
              </p>
            </>
          ) : (
            <p className="zs-lb__you-need">
              {tab === 'league'
                ? account
                  ? t('You are not on this week’s board yet. Answers saved to your account put you on it.')
                  : t('Sign in, and your answers put you on this board.')
                : t('Join a class to see your place in it.')}
            </p>
          )}
          <Link to={nextTo} className="zs-btn zs-btn--primary zs-btn--block">
            {step?.warmup ? t('Do my warm-up') : t('Do my next step')}
          </Link>
        </div>

        <div className="zs-card zs-lb__box">
          <h2>{t('How to earn XP')}</h2>
          <ul className="zs-lb__earn">
            {XP_RULES.map(([k, v]) => (
              <li key={k}>
                <span>{t(k)}</span>
                <b>{t(v)}</b>
              </li>
            ))}
          </ul>
          <p className="zs-muted zs-lb__note">{t('Weekly boards reset every Monday at 00:00, Tashkent time.')}</p>
          {tab === 'league' && <p className="zs-muted zs-lb__note">{t('Right now the League counts answers saved to your account: {rule} Stair XP joins it once the stair is saved to your account.', { rule: t(LEAGUE_RULE) })}</p>}
        </div>

        <JoinClass key={user.classCode || 'none'} code={user.classCode} />
      </aside>
    </div>
  );
}
