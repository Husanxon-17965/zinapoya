import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_REMINDERS, decide, inQuiet, liveStreak, messageFor, practiseToday, showBanner, smartHour } from './reminders.js';

const base = { hour: 19, weekday: 3, practisedToday: false, streak: 4, sentToday: [], ignoredDays: 0, lastCalm: null, today: '2026-12-16', practiceHours: [], examWeeks: 9 };
const at = (patch, settings = DEFAULT_REMINDERS) => decide(settings, { ...base, ...patch });

test('quiet hours, also across midnight', () => {
  assert.equal(inQuiet(23 * 60, '22:30', '08:00'), true);
  assert.equal(inQuiet(7 * 60 + 59, '22:30', '08:00'), true);
  assert.equal(inQuiet(8 * 60, '22:30', '08:00'), false);
  assert.equal(inQuiet(22 * 60, '22:30', '08:00'), false);
  assert.equal(inQuiet(13 * 60, '12:00', '14:00'), true);
  assert.equal(inQuiet(13 * 60, '08:00', '08:00'), false);
});

test('smart time: an hour before the usual practice hour, 8–21, 19 with no history', () => {
  assert.equal(smartHour([]), 19);
  assert.equal(smartHour([20, 20, 9]), 19);
  assert.equal(smartHour([6, 6]), 8);
  assert.equal(smartHour([23]), 21);
});

test('daily reminder: at the chosen hour, only on a day with no step (spec 4.6)', () => {
  assert.equal(at({}), 'daily');
  assert.equal(at({ hour: 18 }), null);
  assert.equal(at({ practisedToday: true }), null);
  assert.equal(at({ sentToday: ['daily'] }), null);
  assert.equal(at({}, { ...DEFAULT_REMINDERS, enabled: false }), null);
  assert.equal(at({}, { ...DEFAULT_REMINDERS, channels: [] }), null);
  assert.equal(at({ hour: 8 }, { ...DEFAULT_REMINDERS, time: '08:00' }), 'daily');
  assert.equal(at({ hour: 19, practiceHours: [20, 20] }, { ...DEFAULT_REMINDERS, time: 'smart' }), 'daily');
});

test('streak rescue at 22:00, at most 2 a day, never in quiet hours', () => {
  assert.equal(at({ hour: 22, sentToday: ['daily'] }), 'rescue');
  assert.equal(at({ hour: 22, streak: 0, sentToday: ['daily'] }), null);
  assert.equal(at({ hour: 22, sentToday: ['daily', 'exam'] }), null); // already 2
  assert.equal(at({ hour: 22 }, { ...DEFAULT_REMINDERS, streakRescue: false }), null);
  assert.equal(at({ hour: 22 }, { ...DEFAULT_REMINDERS, quietFrom: '21:00' }), null);
  assert.equal(at({ hour: 19 }, { ...DEFAULT_REMINDERS, quietFrom: '18:00', quietTo: '20:00' }), null);
});

test('exam countdown on Mondays takes the daily slot', () => {
  assert.equal(at({ weekday: 1 }), 'exam');
  assert.equal(at({ weekday: 1, sentToday: ['exam'] }), 'daily');
  assert.equal(at({ weekday: 1, examWeeks: null }), 'daily');
  assert.equal(at({ weekday: 1 }, { ...DEFAULT_REMINDERS, examCountdown: false }), 'daily');
});

test('after 3 ignored days: one calm message a week, nothing else', () => {
  assert.equal(at({ ignoredDays: 3 }), 'calm');
  assert.equal(at({ ignoredDays: 5, lastCalm: '2026-12-12' }), null); // 4 days ago
  assert.equal(at({ ignoredDays: 9, lastCalm: '2026-12-09' }), 'calm'); // a week ago
  assert.equal(at({ ignoredDays: 3, hour: 22 }), null); // no rescue in calm mode
});

test('messages are short and always say the time needed', () => {
  const m = messageFor('daily', { step: { n: 9, minutes: 4, short: 'Learn 6 topic words, then say each one.' }, passed: 8, total: 24 });
  assert.deepEqual(m, { title: 'Step 9 is waiting · 4 min', body: 'Learn 6 topic words, then say each one. Your stair is 8/24.' });
  assert.match(messageFor('daily', {}).title, /4 min/);
  assert.equal(messageFor('rescue', { streak: 4 }).title, 'Your 4-day streak ends tonight');
  assert.equal(messageFor('calm', { name: 'Husan Bakirov' }).title, 'We saved your place, Husan');
});

test('banner after 18:00 on a day with no step', () => {
  assert.equal(showBanner({ hour: 18, practisedToday: false }), true);
  assert.equal(showBanner({ hour: 17, practisedToday: false }), false);
  assert.equal(showBanner({ hour: 20, practisedToday: true }), false);
});

test('streak: grows once a day, +5 XP when it continues, lives until the day after', () => {
  const today = '2026-12-16';
  assert.deepEqual(practiseToday({ streak: 4, lastPracticeDate: '2026-12-15' }, today), { streak: 5, lastPracticeDate: today, xp: 5 });
  assert.deepEqual(practiseToday({ streak: 5, lastPracticeDate: today }, today), { streak: 5, lastPracticeDate: today, xp: 0 });
  assert.deepEqual(practiseToday({ streak: 4, lastPracticeDate: '2026-12-13' }, today), { streak: 1, lastPracticeDate: today, xp: 0 });
  assert.deepEqual(practiseToday({}, today), { streak: 1, lastPracticeDate: today, xp: 0 });
  assert.equal(liveStreak({ streak: 4, lastPracticeDate: '2026-12-15' }, today), 4);
  assert.equal(liveStreak({ streak: 4, lastPracticeDate: '2026-12-14' }, today), 0);
});
