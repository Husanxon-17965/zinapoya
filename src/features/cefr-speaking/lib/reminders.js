// Reminders and the daily streak (spec S20, 4.6). Plain functions, checked in reminders.test.js.
// The server copy of decide() lives in supabase/functions/reminders/index.ts — keep the two in step.
//
// Rules (spec 4.6):
//  · daily reminder at the chosen hour, only if no step was done (or tried) today
//  · streak rescue 2 hours before midnight (22:00) if the streak is at risk
//  · exam countdown on Mondays, at the chosen hour
//  · at most 2 a day, never in quiet hours
//  · after 3 ignored days: one calm message a week, until the student comes back
import { addDays } from './words.js';

/** ReminderSettings (spec 5). time = 'HH:00' or 'smart'. */
export const DEFAULT_REMINDERS = {
  enabled: true,
  time: '19:00',
  channels: ['push'],
  quietFrom: '22:30',
  quietTo: '08:00',
  streakRescue: true,
  leaderboardNews: true,
  examCountdown: true,
};

export const TIME_CHIPS = ['08:00', '13:00', '19:00', '21:00', 'smart'];
export const CHANNELS = [
  ['push', 'Phone push'],
  ['telegram', 'Telegram bot'],
  ['email', 'Email'],
];
export const RESCUE_HOUR = 22;
export const MAX_PER_DAY = 2;
export const CALM_AFTER = 3;
export const BANNER_FROM = 18;

const toMin = (hhmm) => {
  const [h, m] = String(hhmm).split(':').map(Number);
  return h * 60 + (m || 0);
};

/** Is this minute of the day inside the quiet hours? Handles hours that cross midnight (22:30–08:00). */
export function inQuiet(minute, from, to) {
  const a = toMin(from);
  const b = toMin(to);
  if (a === b) return false;
  return a < b ? minute >= a && minute < b : minute >= a || minute < b;
}

/**
 * "Smart time": an hour before the hour the student practises most often (8–21), or 19 with no history.
 * hours = the hours (0–23) of recent practice.
 */
export function smartHour(hours = []) {
  if (!hours.length) return 19;
  const count = new Map();
  for (const h of hours) count.set(h, (count.get(h) || 0) + 1);
  const best = [...count.entries()].sort((x, y) => y[1] - x[1] || x[0] - y[0])[0][0];
  return Math.min(21, Math.max(8, best - 1));
}

/** The hour the daily reminder goes out. */
export const reminderHour = (settings, practiceHours) => (settings.time === 'smart' ? smartHour(practiceHours) : toMin(settings.time) / 60);

/**
 * What to send in this hour, or null. ctx:
 *   hour (0–23, Tashkent), weekday (0 = Sunday), practisedToday, streak (days up to yesterday),
 *   sentToday ['daily' | 'rescue' | 'exam' | 'calm'], ignoredDays, lastCalm ('YYYY-MM-DD' | null), today,
 *   practiceHours, examWeeks (null if no exam date)
 */
export function decide(settings, ctx) {
  if (!settings?.enabled || !settings.channels?.length) return null;
  if (ctx.practisedToday) return null;
  if (ctx.sentToday.length >= MAX_PER_DAY) return null;
  if (inQuiet(ctx.hour * 60, settings.quietFrom, settings.quietTo)) return null;
  const at = reminderHour(settings, ctx.practiceHours);

  // Came back after ignoring 3 days of reminders? Only one calm message a week until then.
  if (ctx.ignoredDays >= CALM_AFTER) {
    const calmDue = !ctx.lastCalm || addDays(ctx.lastCalm, 7) <= ctx.today;
    return ctx.hour === at && calmDue && !ctx.sentToday.includes('calm') ? 'calm' : null;
  }
  if (ctx.hour === at && settings.examCountdown && ctx.weekday === 1 && ctx.examWeeks != null && !ctx.sentToday.includes('exam')) return 'exam';
  if (ctx.hour === at && !ctx.sentToday.includes('daily')) return 'daily';
  if (ctx.hour === RESCUE_HOUR && settings.streakRescue && ctx.streak > 0 && !ctx.sentToday.includes('rescue')) return 'rescue';
  return null;
}

/**
 * The words of a message (copy style: short, friendly, always with the time needed).
 * info: { name, step: { n, minutes, short }, passed, total, streak, examWeeks, stepsThisWeek }
 */
export function messageFor(kind, info) {
  const first = (info.name || '').split(' ')[0];
  const step = info.step;
  switch (kind) {
    case 'daily':
      return step
        ? { title: `Step ${step.n} is waiting · ${step.minutes} min`, body: `${step.short} Your stair is ${info.passed}/${info.total}.` }
        : { title: 'Your next step is waiting · 4 min', body: 'One short step keeps you moving up.' };
    case 'rescue':
      return { title: `Your ${info.streak}-day streak ends tonight`, body: 'One step keeps it. The quickest is a 2-min game.' };
    case 'exam':
      return { title: `${info.examWeeks} weeks to your exam`, body: `This week: ${info.stepsThisWeek || 7} steps keeps you on plan.` };
    case 'calm':
      return { title: first ? `We saved your place, ${first}` : 'We saved your place', body: 'Your stair is where you left it. One step takes about 4 minutes.' };
    default:
      return null;
  }
}

/** The in-app banner (spec 4.6): after 18:00 on a day with no step. */
export const showBanner = ({ hour, practisedToday }) => hour >= BANNER_FROM && !practisedToday;

// ---- Streak (spec 4.5: +5 XP per streak day) ----

/** The streak as it stands today: it lives while the last practice day is today or yesterday. */
export function liveStreak(user, today) {
  if (!user.lastPracticeDate) return 0;
  return user.lastPracticeDate === today || user.lastPracticeDate === addDays(today, -1) ? user.streak || 0 : 0;
}

/**
 * A step was done (or tried) today: returns { streak, lastPracticeDate, xp } — the streak grows once a day,
 * and that first step of a day in a streak earns +5 XP.
 */
export function practiseToday(user, today) {
  if (user.lastPracticeDate === today) return { streak: user.streak || 1, lastPracticeDate: today, xp: 0 };
  const continues = user.lastPracticeDate === addDays(today, -1);
  const streak = continues ? (user.streak || 0) + 1 : 1;
  return { streak, lastPracticeDate: today, xp: continues ? 5 : 0 };
}
