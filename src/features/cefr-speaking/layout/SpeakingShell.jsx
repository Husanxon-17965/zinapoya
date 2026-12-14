// The frame around every /cefr/speaking page: top bar, side menu (laptop/tablet), phone tab bar.
// Everything sits inside `.zs`, which carries the spec's colours (theme.css).
import { Suspense } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useApp } from '../../../app/state.jsx';
import TopBar from './TopBar.jsx';
import SideNav from './SideNav.jsx';
import PhoneTabBar from './PhoneTabBar.jsx';
import { isFocusPage } from '../routes.js';
import { useStair } from '../lib/store.js';
import { liveStreak } from '../lib/reminders.js';
import { todayISO } from '../lib/words.js';
import ReminderBanner from '../ui/ReminderBanner.jsx';
import '../theme.css';
import './shell.css';

export default function SpeakingShell() {
  const { pathname } = useLocation();
  const { user: account, profile } = useApp();
  const { user, counts, navCollapsed, summary } = useStair();
  // A logged-in student's real first name; the mock name otherwise.
  const name = (profile?.name || account?.name || user.name || '').split(' ')[0];
  const focus = isFocusPage(pathname);

  return (
    <div className={`zs zs-shell ${focus ? 'is-focus' : ''}`}>
      <TopBar name={name} streak={liveStreak(user, todayISO())} notifications={counts.notifications} />
      <div className="zs-body">
        <SideNav user={user} counts={counts} summary={summary} collapsed={navCollapsed} />
        <main className="zs-main" id="zs-main">
          <Suspense
            fallback={
              <div className="zs-loading" role="status">
                <span className="zs-spinner" />
              </div>
            }
          >
            {!focus && <ReminderBanner />}
            <Outlet />
          </Suspense>
        </main>
      </div>
      {!focus && <PhoneTabBar />}
    </div>
  );
}
