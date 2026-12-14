// Side menu (spec 2.1): only the Speaking section's own pages, the "Ask the coach" button and the
// level card. ≈20% of a laptop screen; it can shrink to icons (‹ button). Tablets always get icons.
import { Link, useLocation } from 'react-router-dom';
import { useT } from '../../../i18n/index.js';
import ZIcon from '../ui/Icon.jsx';
import { ZS_PATHS, sideItemFor } from '../routes.js';
import { nextLevel, towardsGoal, weeksUntil } from '../lib/levels.js';
import { update, useWordsToday } from '../lib/store.js';
import { ordinal } from '../lib/board.js';
import { useLeague } from '../lib/league.js';
import { useApp } from '../../../app/state.jsx';

function useItems(counts, summary) {
  const t = useT();
  const words = useWordsToday();
  const { user: account } = useApp();
  const myRank = useLeague(!!account).rows.find((r) => r.me)?.rank;
  const next = summary.current ? summary.current.n : summary.total;
  return [
    { id: 'home', icon: 'home', label: 'Home', to: ZS_PATHS.home },
    { id: 'stair', icon: 'stair', label: 'My stair', to: ZS_PATHS.stair, meta: `${next} / ${summary.total}` },
    { id: 'practice', icon: 'list', label: 'Practice', to: ZS_PATHS.practice, meta: String(counts.practiceQuestions) },
    { id: 'mock', icon: 'clock', label: 'Mock test', to: ZS_PATHS.mock, meta: t('{n} min', { n: counts.mockMinutes }) },
    { id: 'words', icon: 'book', label: 'Words', to: ZS_PATHS.words, meta: words.left ? t('{n} today', { n: words.left }) : '✓' },
    { id: 'games', icon: 'game', label: 'Games', to: ZS_PATHS.games, meta: t('New') },
    { id: 'results', icon: 'chart', label: 'My results', to: ZS_PATHS.results },
    { id: 'leaderboard', icon: 'trophy', label: 'Leaderboard', to: ZS_PATHS.leaderboard, meta: myRank ? ordinal(myRank) : '' },
  ];
}

function LevelCard({ user }) {
  const t = useT();
  if (!user.checkedAt) {
    return (
      <Link to={ZS_PATHS.check} className="zs-side__level zs-side__level--new">
        <span className="zs-side__level-name">?</span>
        <p className="zs-side__level-note">
          {t('Level not checked yet')} · <b>{t('Find my level')}</b>
        </p>
      </Link>
    );
  }
  const goal = user.goal || nextLevel(user.level);
  const { points, pct } = towardsGoal(user.score, goal);
  const weeks = weeksUntil(user.examDate);
  return (
    <div className="zs-side__level">
      <div className="zs-side__level-top">
        <span className="zs-side__level-name">{user.level}</span>
        <span className="zs-muted">{user.score} / 75</span>
      </div>
      <div className="zs-bar" role="progressbar" aria-label={t('Score towards {level}', { level: goal })} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
        <span style={{ width: `${pct}%` }} />
      </div>
      <p className="zs-side__level-note">
        {points > 0 ? (
          <>
            {t('{n} points to', { n: points })} <b>{goal}</b>
          </>
        ) : (
          <>
            {t('Ready for')} <b>{goal}</b>
          </>
        )}
        {weeks != null && <> · {weeks === 1 ? t('exam in 1 week') : t('exam in {n} weeks', { n: weeks })}</>}
      </p>
    </div>
  );
}

export default function SideNav({ user, counts, summary, collapsed }) {
  const t = useT();
  const { pathname } = useLocation();
  const active = sideItemFor(pathname);
  const items = useItems(counts, summary);

  return (
    <aside className={`zs-side ${collapsed ? 'is-collapsed' : ''}`} aria-label={t('Speaking menu')}>
      <div className="zs-side__head">
        <span className="zs-label zs-side__title">{t('Speaking')}</span>
        <button
          type="button"
          className="zs-ibtn zs-side__toggle"
          aria-label={t(collapsed ? 'Show the full menu' : 'Show icons only')}
          aria-expanded={!collapsed}
          onClick={() => update((s) => ({ ...s, navCollapsed: !s.navCollapsed }))}
        >
          <ZIcon name={collapsed ? 'chevron-right' : 'chevron-left'} size={13} stroke={2.4} />
        </button>
      </div>

      <nav className="zs-side__nav">
        {items.map((it) => (
          <Link
            key={it.id}
            to={it.to}
            className={`zs-side__item ${active === it.id ? 'is-on' : ''}`}
            aria-current={active === it.id ? 'page' : undefined}
            title={t(it.label)}
          >
            <ZIcon name={it.icon} size={18} />
            <span className="zs-side__label">{t(it.label)}</span>
            {it.meta && <span className="zs-side__meta">{it.meta}</span>}
          </Link>
        ))}
      </nav>

      <Link to={ZS_PATHS.coach} className="zs-btn zs-btn--coach zs-side__coach" title={t('Ask the coach')}>
        <ZIcon name="chat" size={17} />
        <span className="zs-side__label">{t('Ask the coach')}</span>
      </Link>

      <LevelCard user={user} />
    </aside>
  );
}
