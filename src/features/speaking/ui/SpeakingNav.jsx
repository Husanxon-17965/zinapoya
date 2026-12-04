// Speaking menus (guide 8.3): top bar + tab bar on computers, top bar + section row + bottom tab bar
// on phones (guide 13). Exam screens use ExamBar instead, so learners don't click away mid-test.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import Logo from '../../../shared/components/Logo.jsx';
import LangSwitch from '../../../shared/components/LangSwitch.jsx';
import UserMenu from '../../../shared/components/UserMenu.jsx';
import { useApp } from '../../../app/state.jsx';
import { skillName, useLang, useT } from '../../../i18n/index.js';
import { aiEnabled } from '../../../shared/lib/api.js';
import { onThemeChange, resolvedTheme, setThemeChoice } from '../../../shared/lib/theme.js';
import { useReturning } from '../../../shared/lib/returning.js';
import SpIcon from './Icon.jsx';
import { Button } from './controls.jsx';
import './nav.css';

// The CEFR sections. Only Speaking and Writing exist so far; the others say "Coming soon".
const SECTIONS = [
  { id: 'speaking', label: 'Speaking', to: '/speaking' },
  { id: 'writing', label: 'Writing', to: '/writing' },
  { id: 'reading', label: 'Reading', to: null },
  { id: 'listening', label: 'Listening', to: null },
];

/** Event that opens the small coach panel (shared/components/CoachChat.jsx); the tab opens the /coach page. */
export const OPEN_COACH = 'zp-open-coach';

// Which tab is lit for this page.
function activeTab(pathname, hash) {
  if (pathname === '/leaderboard' || (pathname === '/progress' && hash === '#leaderboard')) return 'leaderboard';
  if (['/progress', '/history', '/mistakes'].includes(pathname)) return 'progress';
  if (pathname === '/coach') return 'ai';
  if (pathname === '/games' || pathname.startsWith('/games/')) return 'games';
  if (pathname === '/vocab' || pathname.startsWith('/vocab/') || pathname === '/phrases') return 'words';
  return 'practice';
}

function useTabs() {
  const { user } = useApp();
  const tabs = [
    { id: 'practice', icon: 'mic', label: 'Practice', to: '/speaking' },
    { id: 'games', icon: 'game', label: 'Games', to: '/games' },
    { id: 'words', icon: 'book', label: 'Words', to: '/vocab' },
  ];
  // The coach, the leaderboard and progress need an account.
  if (user && aiEnabled) tabs.push({ id: 'ai', icon: 'sparkle', label: 'AI coach', to: '/coach' });
  if (user) {
    tabs.push({ id: 'leaderboard', icon: 'podium', label: 'Leaderboard', to: '/leaderboard' });
    tabs.push({ id: 'progress', icon: 'trending-up', label: 'Progress', to: '/progress' });
  }
  return tabs;
}

function useTheme() {
  const [theme, setTheme] = useState(resolvedTheme);
  useEffect(() => onThemeChange(() => setTheme(resolvedTheme())), []);
  return theme;
}

/** Sun / moon switch. The active one has a filled circle behind it. */
function ThemeSwitch() {
  const t = useT();
  const theme = useTheme();
  return (
    <div className="spn-theme" role="radiogroup" aria-label={t('Light or dark')}>
      {[
        ['light', 'sun', 'Light mode'],
        ['dark', 'moon', 'Dark mode'],
      ].map(([id, icon, label]) => (
        <button
          key={id}
          type="button"
          role="radio"
          aria-checked={theme === id}
          aria-label={t(label)}
          title={t(label)}
          className={theme === id ? 'is-on' : ''}
          onClick={() => setThemeChoice(id)}
        >
          <SpIcon name={icon} size={16} />
        </button>
      ))}
    </div>
  );
}

const SectionSwitcher = ({ className = '', ref, hidden = false }) => {
  const t = useT();
  return (
    <nav className={`spn-sections ${className}`} aria-label={t('CEFR sections')} ref={ref} aria-hidden={hidden || undefined} inert={hidden || undefined}>
      {SECTIONS.map((s) =>
        s.id === 'speaking' ? (
          <Link key={s.id} to={s.to} className="spn-sec is-on" aria-current="page">
            <SpIcon name="mic" size={15} />
            {skillName(t, s.label)}
          </Link>
        ) : s.to ? (
          <Link key={s.id} to={s.to} className={`spn-sec spn-sec--${s.id}`}>
            <span className="spn-dot" aria-hidden="true" />
            {skillName(t, s.label)}
          </Link>
        ) : (
          <span key={s.id} className={`spn-sec spn-sec--${s.id} is-soon`} title={t('Coming soon')} aria-disabled="true">
            <span className="spn-dot" aria-hidden="true" />
            {skillName(t, s.label)}
            <small>{t('Soon')}</small>
          </span>
        ),
      )}
    </nav>
  );
};

/**
 * Does the section switcher fit in the top bar between the logo side and the buttons side?
 * Measured, not guessed: Uzbek and Russian labels are much longer than English ones.
 * The bar copy is always measured (kept in the layout, but invisible when it does not fit).
 */
function useSwitcherFits(deps) {
  const topRef = useRef(null);
  const leftRef = useRef(null);
  const rightRef = useRef(null);
  const secRef = useRef(null);
  const [fits, setFits] = useState(true);
  useLayoutEffect(() => {
    const check = () => {
      const top = topRef.current;
      if (!top || !secRef.current) return;
      const need = leftRef.current.offsetWidth + secRef.current.scrollWidth + rightRef.current.offsetWidth + 2 * 24;
      setFits(need <= top.clientWidth - 64);
    };
    check();
    const ro = new ResizeObserver(check);
    ro.observe(topRef.current);
    ro.observe(rightRef.current);
    document.fonts?.addEventListener?.('loadingdone', check);
    return () => {
      ro.disconnect();
      document.fonts?.removeEventListener?.('loadingdone', check);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return { topRef, leftRef, rightRef, secRef, fits };
}

function Tab({ tab, on, compact = false }) {
  const t = useT();
  const cls = `spn-tab ${on ? 'is-on' : ''}`;
  const inner = (
    <>
      <SpIcon name={tab.icon} size={compact ? 22 : 17} />
      <span>{t(tab.label)}</span>
    </>
  );
  if (tab.onClick) {
    return (
      <button type="button" className={cls} onClick={tab.onClick}>
        {inner}
      </button>
    );
  }
  return (
    <NavLink to={tab.to} className={cls} aria-current={on ? 'page' : undefined}>
      {inner}
    </NavLink>
  );
}

export default function SpeakingNav() {
  const t = useT();
  const { user, stats } = useApp();
  const returning = useReturning();
  const { pathname, hash } = useLocation();
  const tabs = useTabs();
  const active = activeTab(pathname, hash);
  const lang = useLang();
  const fit = useSwitcherFits([lang, !!user]);
  // Phones: 5 icons at the bottom (the leaderboard lives inside Progress there).
  const phoneTabs = tabs.filter((tab) => tab.id !== 'leaderboard');

  return (
    <>
      <header className={`spn ${fit.fits ? '' : 'spn--stacked'}`}>
        <div className="spn__top" ref={fit.topRef}>
          <div className="spn__left" ref={fit.leftRef}>
            <Link to="/" className="logo spn__logo" title={t('Zinapoya homepage')}>
              <Logo />
            </Link>
            <Link to="/cefr" className="spn__back" title={t('Back to CEFR home')}>
              <SpIcon name="chevron-left" size={15} />
              CEFR
            </Link>
          </div>

          <SectionSwitcher className="spn-sections--bar" ref={fit.secRef} hidden={!fit.fits} />

          <div className="spn__right" ref={fit.rightRef}>
            <LangSwitch />
            <span className="spn__wide">
              <ThemeSwitch />
            </span>
            {user ? (
              <>
                <span className="spn-streak" title={t('Days in a row')}>
                  <SpIcon name="flame" size={16} />
                  <span className="sp-num">{stats.streak}</span>
                </span>
                <UserMenu
                  size={40}
                  extra={
                    <div className="spn__menu-theme">
                      <ThemeSwitch />
                    </div>
                  }
                />
              </>
            ) : returning ? (
              <Button to="/login" size="m">
                {t('Log in')}
              </Button>
            ) : (
              <>
                <Link to="/login" className="spn__login">
                  {t('Log in')}
                </Link>
                <Button to="/signup" size="m">
                  {t('Start free')}
                </Button>
              </>
            )}
          </div>
        </div>

        {/* When it does not fit (smaller screens, long words): the switcher gets its own scrollable row. */}
        {!fit.fits && <SectionSwitcher className="spn-sections--row" />}

        <div className="spn__sub">
          <nav className="spn-tabs" aria-label={t('Speaking menu')}>
            {tabs.map((tab) => (
              <Tab key={tab.id} tab={tab} on={active === tab.id} />
            ))}
          </nav>
          <Button to="/mock" icon="mic" className="spn__mock">
            {t('Full mock test')}
          </Button>
        </div>
      </header>

      <nav className="spn-bottom" aria-label={t('Speaking menu')}>
        {phoneTabs.map((tab) => (
          <Tab key={tab.id} tab={tab} on={active === tab.id || (tab.id === 'progress' && active === 'leaderboard')} compact />
        ))}
      </nav>
    </>
  );
}
