// S20 Reminders (spec S20, 4.6): the in-app banner example on top, then the settings — daily reminder
// switch, time chips, channels, quiet hours, streak rescue, leaderboard news, exam countdown — and a
// lock-screen preview built from the student's real next step.
// "Phone push" uses the site's live push system on this device (shared/lib/pwa.js). The chosen time,
// quiet hours and Telegram work once the new reminder service is live (supabase/functions/reminders).
import { useEffect, useRef, useState } from 'react';
import { dateLocale, useLang, useT } from '../../../i18n/index.js';
import { useApp } from '../../../app/state.jsx';
import { api } from '../../../shared/lib/api.js';
import { currentSubscription, disableReminders, enableReminders, isIOS, isStandalone, pushSupported } from '../../../shared/lib/pwa.js';
import { CHANNELS, TIME_CHIPS, liveStreak, messageFor, reminderHour } from '../lib/reminders.js';
import { STEP_TYPES } from '../lib/stair.js';
import { weeksUntil } from '../lib/levels.js';
import { ordinal } from '../lib/board.js';
import { useLeague } from '../lib/league.js';
import { update, useStair } from '../lib/store.js';
import { todayISO } from '../lib/words.js';
import { BannerBody } from '../ui/ReminderBanner.jsx';
import './reminders.css';

const HALF_HOURS = Array.from({ length: 48 }, (_, i) => `${String(Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`);
const hh = (h) => `${String(h).padStart(2, '0')}:00`;

function Switch({ on, label, onChange, disabled }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} className="zs-switch" onClick={() => onChange(!on)} disabled={disabled}>
      <span />
    </button>
  );
}

function setReminders(patch) {
  update((s) => ({ ...s, user: { ...s.user, reminders: { ...s.user.reminders, ...patch } } }));
}

/** The real push subscription of this device: 'checking' | 'on' | 'off' | 'unsupported'. */
function usePushState() {
  const [state, setState] = useState('checking');
  useEffect(() => {
    let live = true;
    if (!pushSupported()) {
      setState('unsupported');
      return undefined;
    }
    currentSubscription()
      .then((sub) => live && setState(sub ? 'on' : 'off'))
      .catch(() => live && setState('off'));
    return () => {
      live = false;
    };
  }, []);
  return [state, setState];
}

const SETTING_KEYS = ['enabled', 'time', 'channels', 'quietFrom', 'quietTo', 'streakRescue', 'leaderboardNews', 'examCountdown'];
const pick = (r) => Object.fromEntries(SETTING_KEYS.map((k) => [k, r[k]]));

/**
 * The settings on the student's account (migration 14). status: 'off' (signed out) | 'loading' | 'live' |
 * 'not-live' (the server part is not switched on yet: settings stay on this device) | 'error'.
 * While live, every change is saved to the account a moment later.
 */
function useServerSettings(account, reminders) {
  const [status, setStatus] = useState(account ? 'loading' : 'off');
  const [linked, setLinked] = useState(false);
  const loaded = useRef(false);

  async function load() {
    try {
      const data = await api.reminderSettings();
      if (data) {
        const { telegramLinked, ...rest } = data;
        setLinked(telegramLinked);
        setReminders(rest);
      } else {
        await api.saveReminderSettings(pick(reminders)); // first time: this device's settings go to the account
      }
      setStatus('live');
    } catch (e) {
      setStatus(e.notLive ? 'not-live' : 'error');
    } finally {
      loaded.current = true;
    }
  }
  useEffect(() => {
    if (account) load();
    else setStatus('off');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [account?.id]);

  const key = JSON.stringify(pick(reminders));
  useEffect(() => {
    if (status !== 'live' || !loaded.current) return undefined;
    const timer = setTimeout(() => api.saveReminderSettings(JSON.parse(key)).catch(() => setStatus('error')), 600);
    return () => clearTimeout(timer);
  }, [key, status]);

  return { status, linked, setLinked, reload: load };
}

export default function Reminders() {
  const t = useT();
  useLang(); // draw again when the language changes
  const { user: account } = useApp();
  const { user, summary } = useStair();
  const r = user.reminders;
  const today = todayISO();
  const streak = liveStreak(user, today);
  const step = summary.current;
  const [push, setPush] = usePushState();
  const [pushMsg, setPushMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const server = useServerSettings(account, r);
  const [tgLink, setTgLink] = useState('');
  const league = useLeague(!!account);
  const myRank = league.rows.find((x) => x.me)?.rank;

  async function togglePush() {
    setPushMsg('');
    if (push === 'unsupported') {
      setPushMsg(isIOS() && !isStandalone() ? t('On iPhone, first add Zinapoya to your Home Screen (Share → Add to Home Screen), then open it from there.') : t('This browser cannot show reminders. Try Chrome, Edge or Safari.'));
      return;
    }
    if (!account) {
      setPushMsg(t('Log in first: reminders are sent to your account.'));
      return;
    }
    setBusy(true);
    try {
      if (push === 'on') {
        await disableReminders();
        setPush('off');
        setReminders({ channels: r.channels.filter((c) => c !== 'push') });
      } else {
        await enableReminders();
        setPush('on');
        setReminders({ channels: [...new Set([...r.channels, 'push'])] });
      }
    } catch (e) {
      setPushMsg(e.message || t('Something went wrong. Please try again.'));
    } finally {
      setBusy(false);
    }
  }

  async function toggleTelegram() {
    setPushMsg('');
    if (server.status !== 'live') {
      setPushMsg(account ? t('The Telegram bot opens soon. Your choice is saved.') : t('Log in first: reminders are sent to your account.'));
      if (account) setReminders({ channels: r.channels.includes('telegram') ? r.channels.filter((c) => c !== 'telegram') : [...r.channels, 'telegram'] });
      return;
    }
    setBusy(true);
    try {
      if (server.linked) {
        await api.telegramUnlink();
        server.setLinked(false);
        setTgLink('');
        setReminders({ channels: r.channels.filter((c) => c !== 'telegram') });
      } else {
        setTgLink(await api.telegramLink());
      }
    } catch (e) {
      setPushMsg(e.notLive ? t('The Telegram bot is not switched on yet.') : e.message || t('Something went wrong. Please try again.'));
    } finally {
      setBusy(false);
    }
  }

  function toggleChannel(id) {
    if (id === 'push') return togglePush();
    if (id === 'telegram') return toggleTelegram();
    setReminders({ channels: r.channels.includes(id) ? r.channels.filter((c) => c !== id) : [...r.channels, id] });
    return undefined;
  }

  // Lock-screen preview (spec S20), built from the real next step.
  const hour = reminderHour(r, user.practiceHours);
  const shownTime = hh(hour);
  const dateLine = new Date().toLocaleDateString(dateLocale(), { weekday: 'long', day: 'numeric', month: 'long' });
  const info = {
    name: user.name,
    step: step && { n: step.n, minutes: step.minutes, short: t(STEP_TYPES[step.type].short) },
    passed: summary.passed,
    total: summary.total,
    streak: Math.max(streak, 1),
    examWeeks: weeksUntil(user.examDate),
  };
  const daily = messageFor('daily', info);
  const rescue = messageFor('rescue', info);
  const exam = info.examWeeks != null ? messageFor('exam', info) : null;
  const cards = [
    { e: 'Z', c: '#2DD4BF', when: t('now'), ...daily },
    r.streakRescue && { e: '🔥', c: '#FFC928', when: '22:00', ...rescue },
    r.leaderboardNews && {
      e: '↑',
      c: '#B9B0FF',
      when: t('Sun'),
      title: t('Someone passed you on the leaderboard'),
      body: myRank ? t('You are {r}. One step gets you back up.', { r: ordinal(myRank + 1) }) : t('One step gets you back up.'),
    },
    r.examCountdown && exam && { e: '✓', c: '#18B888', when: t('Mon'), ...exam },
  ].filter(Boolean);

  const channelNote = {
    push:
      push === 'on'
        ? t('On for this device.')
        : push === 'unsupported'
          ? t('Not available in this browser.')
          : push === 'checking'
            ? t('Checking this device…')
            : t('Off for this device. Tap to turn on.'),
    telegram:
      server.status !== 'live'
        ? t('Coming soon: connect the Zinapoya bot.')
        : server.linked
          ? t('Connected. Send /stop to the bot, or tap here, to turn it off.')
          : t('Not connected. Tap to connect.'),
    email: t('Coming soon.'),
  };

  return (
    <div className="zs-page zs-rem">
      {step && <BannerBody step={step} streak={streak} example />}

      <header>
        <h1 className="zs-title">{t('Reminders')}</h1>
        <p className="zs-muted zs-rem__line">{t('One friendly nudge a day, only on days you haven’t practised yet.')}</p>
      </header>

      <div className="zs-rem__layout">
        <section className="zs-card zs-rem__settings" aria-label={t('Reminder settings')}>
          <div className="zs-rem__row">
            <div>
              <h2>{t('Daily reminder')}</h2>
              <p className="zs-muted">{t('Skipped automatically if you already did a step today')}</p>
            </div>
            <Switch on={r.enabled} label={t('Daily reminder')} onChange={(on) => setReminders({ enabled: on })} />
          </div>

          <fieldset className={`zs-rem__block ${r.enabled ? '' : 'is-off'}`} disabled={!r.enabled}>
            <legend>{t('What time?')}</legend>
            <div className="zs-rem__chips">
              {TIME_CHIPS.map((c) => (
                <button key={c} type="button" className="zs-rem__chip" aria-pressed={r.time === c} onClick={() => setReminders({ time: c })}>
                  {c === 'smart' ? t('Smart time') : c}
                </button>
              ))}
            </div>
            {r.time === 'smart' && <p className="zs-muted zs-rem__hint">{t('Smart time: an hour before you usually practise. Right now that is {t}.', { t: shownTime })}</p>}
          </fieldset>

          <fieldset className={`zs-rem__block ${r.enabled ? '' : 'is-off'}`} disabled={!r.enabled}>
            <legend>{t('Where?')}</legend>
            <div className="zs-rem__chips">
              {CHANNELS.map(([id, label]) => {
                const on = id === 'push' ? push === 'on' : id === 'telegram' && server.status === 'live' ? server.linked : r.channels.includes(id);
                return (
                  <button key={id} type="button" className="zs-rem__chip zs-rem__chan" aria-pressed={on} onClick={() => toggleChannel(id)} disabled={id !== 'email' && busy}>
                    <span className="zs-rem__tick" aria-hidden="true">
                      {on ? '✓' : ''}
                    </span>
                    {t(label)}
                  </button>
                );
              })}
            </div>
            <ul className="zs-rem__chanlist">
              {CHANNELS.map(([id, label]) => (
                <li key={id}>
                  <b>{t(label)}:</b> <span className="zs-muted">{channelNote[id]}</span>
                </li>
              ))}
            </ul>
            {tgLink && (
              <div className="zs-rem__tg" role="status">
                <p>{t('Open the bot and tap Start. Then come back here.')}</p>
                <a className="zs-btn zs-btn--primary" href={tgLink} target="_blank" rel="noreferrer">
                  {t('Open Telegram')}
                </a>
                <button
                  type="button"
                  className="zs-btn zs-btn--secondary"
                  onClick={async () => {
                    await server.reload();
                    setTgLink('');
                  }}
                >
                  {t('I tapped Start')}
                </button>
              </div>
            )}
            {pushMsg && (
              <p className="zs-rem__msg" role="alert">
                {pushMsg}
              </p>
            )}
          </fieldset>

          <div className={`zs-rem__row ${r.enabled ? '' : 'is-off'}`}>
            <div>
              <h3>{t('Quiet hours')}</h3>
              <p className="zs-muted">{t('No messages while you sleep or study')}</p>
            </div>
            <div className="zs-rem__quiet">
              <select aria-label={t('Quiet from')} value={r.quietFrom} onChange={(e) => setReminders({ quietFrom: e.target.value })} disabled={!r.enabled}>
                {HALF_HOURS.map((h) => (
                  <option key={h}>{h}</option>
                ))}
              </select>
              <span aria-hidden="true">–</span>
              <select aria-label={t('Quiet until')} value={r.quietTo} onChange={(e) => setReminders({ quietTo: e.target.value })} disabled={!r.enabled}>
                {HALF_HOURS.map((h) => (
                  <option key={h}>{h}</option>
                ))}
              </select>
            </div>
          </div>

          {[
            ['streakRescue', 'Streak rescue', 'A second nudge 2 hours before midnight'],
            ['leaderboardNews', 'Leaderboard news', 'When someone passes you, once a week'],
            ['examCountdown', 'Exam countdown', 'Weekly plan check, every Monday'],
          ].map(([key, label, line]) => (
            <div key={key} className={`zs-rem__row ${r.enabled ? '' : 'is-off'}`}>
              <div>
                <h3>{t(label)}</h3>
                <p className="zs-muted">{t(line)}</p>
              </div>
              <Switch on={r[key]} label={t(label)} onChange={(on) => setReminders({ [key]: on })} disabled={!r.enabled} />
            </div>
          ))}

          <p className="zs-muted zs-rem__foot">{t('Max 2 reminders a day. Never during quiet hours. After 3 ignored days we switch to one calm message a week.')}</p>
          <p className="zs-sample zs-rem__now" aria-live="polite">
            {server.status === 'live'
              ? t('Saved to your account. Reminders follow these settings.')
              : server.status === 'error'
                ? t('Saved on this device. Your account could not be reached just now; we will try again next time.')
                : t('Saved on this device. Until the new reminder service is switched on, phone reminders come once a day at 19:00 (Tashkent time); your chosen time, quiet hours and Telegram start then.')}
          </p>
        </section>

        <section className="zs-rem__phone" aria-label={t('What the reminders look like')}>
          <div className="zs-rem__clock">{r.enabled ? shownTime : '--:--'}</div>
          <div className="zs-rem__date">{dateLine}</div>
          {cards.map((n) => (
            <div key={n.title} className="zs-rem__note">
              <span className="zs-rem__noteicon" style={{ background: n.c }} aria-hidden="true">
                {n.e}
              </span>
              <div>
                <div className="zs-rem__notetop">
                  <span>ZINAPOYA</span>
                  <span>{n.when}</span>
                </div>
                <div className="zs-rem__notetitle">{n.title}</div>
                <div className="zs-rem__notebody">{n.body}</div>
              </div>
            </div>
          ))}
          <p className="zs-rem__phonefoot">{t('Examples. Only the first one is sent on a normal day.')}</p>
        </section>
      </div>
    </div>
  );
}
