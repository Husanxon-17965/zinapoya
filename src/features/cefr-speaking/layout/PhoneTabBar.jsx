// Phone tab bar (spec 2.2): Home · Words · Games · Ranks · Me.
// Practice, Mock test and My stair open from Home; Me = My results.
// Not shown during a step or the level check (SpeakingShell decides).
import { Link, useLocation } from 'react-router-dom';
import { useT } from '../../../i18n/index.js';
import ZIcon from '../ui/Icon.jsx';
import { ZS_PATHS, tabFor } from '../routes.js';

const TABS = [
  { id: 'home', icon: 'home', label: 'Home', to: ZS_PATHS.home },
  { id: 'words', icon: 'book', label: 'Words', to: ZS_PATHS.words },
  { id: 'games', icon: 'game', label: 'Games', to: ZS_PATHS.games },
  { id: 'ranks', icon: 'trophy', label: 'Ranks', to: ZS_PATHS.leaderboard },
  { id: 'me', icon: 'chart', label: 'Me', to: ZS_PATHS.results },
];

export default function PhoneTabBar() {
  const t = useT();
  const { pathname } = useLocation();
  const active = tabFor(pathname);
  return (
    <nav className="zs-tabbar" aria-label={t('Speaking menu')}>
      {TABS.map((tab) => (
        <Link key={tab.id} to={tab.to} className={`zs-tabbar__tab ${active === tab.id ? 'is-on' : ''}`} aria-current={active === tab.id ? 'page' : undefined}>
          <ZIcon name={tab.icon} size={22} />
          {t(tab.label)}
        </Link>
      ))}
    </nav>
  );
}
