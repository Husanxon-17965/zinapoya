// The in-app banner (spec 4.6, S20): after 18:00 on a day with no step — "Your 4-day streak ends at
// midnight · Step 9 takes about 4 minutes · Do step 9". It can be closed for the rest of the day.
import { Link, useLocation } from 'react-router-dom';
import { useT } from '../../../i18n/index.js';
import { update, useStair } from '../lib/store.js';
import { liveStreak, showBanner } from '../lib/reminders.js';
import { todayISO } from '../lib/words.js';
import { ZS_PATHS } from '../routes.js';
import './banner.css';

/** The banner's words and link for the current step (also used as the example on the Reminders page). */
export function BannerBody({ step, streak, onClose, example = false }) {
  const t = useT();
  const to = step.warmup ? `${ZS_PATHS.step(step.id)}/warmup` : ZS_PATHS.step(step.id);
  return (
    <div className={`zs-rbanner ${example ? 'is-example' : ''}`} role={example ? undefined : 'status'}>
      <span className="zs-rbanner__icon" aria-hidden="true">
        {streak > 0 ? '🔥' : '⏰'}
      </span>
      <div className="zs-rbanner__text">
        <b>{streak > 0 ? t('Your {n}-day streak ends at midnight.', { n: streak }) : t('No step yet today.')}</b>{' '}
        <span>{t('Step {n} takes about {m} minutes.', { n: step.n, m: step.minutes })}</span>
      </div>
      <Link to={to} className="zs-btn zs-btn--primary zs-rbanner__go">
        {t('Do step {n}', { n: step.n })}
      </Link>
      {example ? (
        <span className="zs-muted zs-rbanner__note">{t('In-app banner · shows after 18:00 if no step today')}</span>
      ) : (
        <button type="button" className="zs-ibtn zs-rbanner__close" aria-label={t('Close for today')} onClick={onClose}>
          ×
        </button>
      )}
    </div>
  );
}

export default function ReminderBanner() {
  const { pathname } = useLocation();
  const { user, summary } = useStair();
  const today = todayISO();
  const step = summary.current;
  const practisedToday = user.lastPracticeDate === today;
  // No banner before the level check (S01): the stair is not there yet.
  if (!user.checkedAt || !step || pathname.startsWith(ZS_PATHS.reminders) || user.bannerClosed === today) return null;
  if (!showBanner({ hour: new Date().getHours(), practisedToday })) return null;
  return <BannerBody step={step} streak={liveStreak(user, today)} onClose={() => update((s) => ({ ...s, user: { ...s.user, bannerClosed: today } }))} />;
}
