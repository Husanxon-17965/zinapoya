// Top bar (spec 2.1): logo · CEFR | the 4 exam sections, always in the same order | streak, bell,
// language, theme, avatar. On phones (spec 2.2): a logo row, then the 4 sections as a chip row.
import { Link } from 'react-router-dom';
import Logo from '../../../shared/components/Logo.jsx';
import LangSwitch from '../../../shared/components/LangSwitch.jsx';
import { skillName, useT } from '../../../i18n/index.js';
import ZIcon from '../ui/Icon.jsx';
import ProfileMenu, { ThemeButton } from './ProfileMenu.jsx';
import { ZS, ZS_PATHS } from '../routes.js';

// The 4 sections never move. Reading and Listening are not built yet: greyed, with "SOON".
const SECTIONS = [
  { id: 'speaking', label: 'Speaking', to: ZS },
  { id: 'writing', label: 'Writing', to: '/writing' },
  { id: 'reading', label: 'Reading', to: null },
  { id: 'listening', label: 'Listening', to: null },
];

export function SectionTabs({ className = '' }) {
  const t = useT();
  return (
    <nav className={`zs-sections ${className}`} aria-label={t('Exam sections')}>
      {SECTIONS.map((s) => {
        const body = (
          <>
            <span className="zs-sections__dot" aria-hidden="true" />
            {skillName(t, s.label)}
            {!s.to && <span className="zs-sections__soon">{t('Soon')}</span>}
          </>
        );
        if (!s.to) {
          return (
            <span key={s.id} className={`zs-sections__tab zs-sections__tab--${s.id} is-soon`} aria-disabled="true" title={t('Coming soon')}>
              {body}
            </span>
          );
        }
        const on = s.id === 'speaking';
        return (
          <Link key={s.id} to={s.to} className={`zs-sections__tab zs-sections__tab--${s.id} ${on ? 'is-on' : ''}`} aria-current={on ? 'page' : undefined}>
            {body}
          </Link>
        );
      })}
    </nav>
  );
}

function Streak({ days }) {
  const t = useT();
  return (
    <span className="zs-streak" title={t('{n}-day streak', { n: days })}>
      <ZIcon name="flame" size={15} />
      {days}
      <span className="zs-sr">{t('day streak')}</span>
    </span>
  );
}

function CefrPill() {
  const t = useT();
  return (
    <Link to="/cefr" className="zs-cefr" aria-label={t('CEFR home: change section')}>
      CEFR
      <ZIcon name="chevron-down" size={11} stroke={2.6} />
    </Link>
  );
}

export default function TopBar({ name, streak, notifications }) {
  const t = useT();
  return (
    <>
      {/* Laptop and tablet */}
      <header className="zs-top">
        <Link to="/" className="zs-top__logo" title={t('Zinapoya homepage')}>
          <Logo size={26} />
        </Link>
        <CefrPill />
        <span className="zs-top__divider" aria-hidden="true" />
        <SectionTabs />
        <div className="zs-top__right">
          <Streak days={streak} />
          <Link
            to={ZS_PATHS.reminders}
            className="zs-ibtn zs-bell"
            aria-label={notifications > 0 ? t('Reminders, {n} new', { n: notifications }) : t('Reminders')}
          >
            <ZIcon name="bell" size={16} />
            {notifications > 0 && (
              <span className="zs-bell__count" aria-hidden="true">
                {notifications}
              </span>
            )}
          </Link>
          <div className="zs-top__lang">
            <LangSwitch />
          </div>
          <ThemeButton />
          <ProfileMenu name={name} notifications={notifications} />
        </div>
      </header>

      {/* Phone */}
      <header className="zs-ptop">
        <div className="zs-ptop__row">
          <Link to="/" className="zs-top__logo" title={t('Zinapoya homepage')}>
            <Logo size={24} />
          </Link>
          <CefrPill />
          <span className="zs-ptop__space" />
          <Streak days={streak} />
          <ProfileMenu name={name} notifications={notifications} />
        </div>
        <SectionTabs className="zs-sections--chips" />
      </header>
    </>
  );
}
