// Leaderboard maths shared by the page and the local demo mode.
// Points follow weekly_leaderboard() / speaking_leaderboard() in supabase/migrations (03 and 13):
// 10 per answer, +5 for Part 2/3, +20 per day with the daily challenge, game points ÷ 10.
// Weeks start on Monday 00:00 Tashkent time (UTC+5, no summer time).
import { weekStartTashkent } from '../../../shared/lib/progress.js';
import { RAW_MAX, levelFor, toScore75 } from '../../speaking/lib/scale.js';

const TZ = 5 * 3600e3;
const DAY = 24 * 3600e3;
const tashkentDay = (d) => new Date(new Date(d).getTime() + TZ).toISOString().slice(0, 10);

/** Start of today in Tashkent, as a Date. */
export function todayStartTashkent(now = new Date()) {
  const t = new Date(now.getTime() + TZ);
  return new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate()) - TZ);
}

/** [start, stop) of a period: 'week' (this week), 'last' (last week) or 'all'. */
export function periodBounds(period, now = new Date()) {
  const week = weekStartTashkent(now);
  if (period === 'last') return [new Date(week.getTime() - 7 * DAY), week];
  if (period === 'all') return [new Date(0), new Date(8.64e15)];
  return [week, new Date(8.64e15)];
}

/** Points earned in [start, stop). */
export function pointsBetween(attempts, games, start, stop) {
  const inside = (x) => {
    const t = new Date(x.created_at);
    return t >= start && t < stop;
  };
  const answers = attempts.filter(inside);
  const daily = new Set(answers.filter((a) => a.mode === 'daily').map((a) => tashkentDay(a.created_at)));
  const gamePts = games.filter(inside).reduce((s, g) => s + (g.score || 0), 0);
  return answers.reduce((s, a) => s + 10 + (a.part === '2' || a.part === '3' ? 5 : 0), 0) + 20 * daily.size + Math.round(gamePts / 10);
}

/** Days in a row with an answer, Tashkent time (alive if the last one was today or yesterday). */
export function streakDays(attempts, now = new Date()) {
  const days = new Set(attempts.map((a) => tashkentDay(a.created_at)));
  let d = todayStartTashkent(now).getTime() + TZ; // today's date at 00:00 "UTC" = Tashkent calendar day
  const key = (ms) => new Date(ms).toISOString().slice(0, 10);
  if (!days.has(key(d))) d -= DAY;
  let n = 0;
  while (days.has(key(d))) {
    n++;
    d -= DAY;
  }
  return n;
}

/** Average of the 4 AI criteria (0–40) over the last 10 marked answers, or null. */
export function levelSum(attempts) {
  const keys = ['fluency', 'vocabulary', 'grammar', 'task'];
  const marked = attempts
    .filter((a) => a.scores && keys.every((k) => typeof a.scores[k] === 'number'))
    .sort((x, y) => (x.created_at < y.created_at ? 1 : -1))
    .slice(0, 10);
  if (!marked.length) return null;
  const sums = marked.map((a) => keys.reduce((s, k) => s + Math.max(0, Math.min(10, a.scores[k])), 0));
  return Math.round((sums.reduce((a, b) => a + b, 0) / sums.length) * 100) / 100;
}

/** level_sum (0–40) → { score: 0–75, level: 'below' | 'B1' | 'B2' | 'C1' }, or null. */
export function levelOf(sum) {
  if (sum === null || sum === undefined) return null;
  const score = toScore75((Number(sum) / 40) * RAW_MAX);
  return { score, level: levelFor(score) };
}

/** Rank with ties (1, 2, 2, 4…) for a list sorted by points, high first. */
function ranks(list, key) {
  return list.map((x) => list.findIndex((y) => y[key] === x[key]) + 1);
}

/**
 * Same rows as speaking_leaderboard(): top 10 with points + me.
 * users: [{ id, name, avatar_url, attempts, games }].
 */
export function buildBoard(users, meId, period = 'week', now = new Date()) {
  const [start, stop] = periodBounds(period, now);
  const today = todayStartTashkent(now);
  const beforeStop = today < stop ? today : stop;
  const all = users
    .map((u) => ({
      u,
      points: pointsBetween(u.attempts, u.games, start, stop),
      before: pointsBetween(u.attempts, u.games, start, beforeStop < start ? start : beforeStop),
    }))
    .sort((a, b) => b.points - a.points || a.u.name.localeCompare(b.u.name));
  const rank = ranks(all, 'points');
  const byBefore = [...all].sort((a, b) => b.before - a.before);
  const prevRank = new Map(byBefore.map((x, i) => [x.u.id, byBefore.findIndex((y) => y.before === x.before) + 1]));
  const players = all.filter((x) => x.points > 0).length;
  return all
    .map((x, i) => ({ x, i }))
    .filter(({ x, i }) => (i < 10 && x.points > 0) || x.u.id === meId)
    .map(({ x, i }) => ({
      rank: rank[i],
      user_id: x.u.id === meId ? x.u.id : null,
      name: x.u.name,
      avatar_url: x.u.avatar_url || null,
      points: x.points,
      is_me: x.u.id === meId,
      streak: streakDays(x.u.attempts, now),
      level_sum: levelSum(x.u.attempts),
      prev_rank: x.before > 0 ? prevRank.get(x.u.id) : null,
      players,
    }));
}

/** ▲ / ▼ since yesterday: positive = moved up. null when there is nothing to compare. */
export function moveOf(row) {
  if (!row.prev_rank || !row.points) return null;
  return row.prev_rank - row.rank;
}

/** Time left until next Monday 00:00 Tashkent: { days, hours }. */
export function timeLeft(now = new Date()) {
  const end = weekStartTashkent(now).getTime() + 7 * DAY;
  const ms = Math.max(0, end - now.getTime());
  return { days: Math.floor(ms / DAY), hours: Math.floor((ms % DAY) / 3600e3) };
}

/**
 * The "Your goal this week" card: the next target above me and how many points it needs.
 * Returns { kind: 'start' } | { kind: 'lead', ahead } | { kind: 'chase', target, need }.
 */
export function weeklyGoal(rows) {
  const me = rows.find((r) => r.is_me);
  if (!me || !me.points) return { kind: 'start' };
  const others = rows.filter((r) => !r.is_me);
  if (me.rank === 1) {
    const second = others.find((r) => r.points <= me.points);
    return { kind: 'lead', ahead: second ? me.points - second.points : me.points };
  }
  const target = me.rank > 5 ? 5 : me.rank > 3 ? 3 : 1;
  const above = others.filter((r) => r.rank <= target).sort((a, b) => a.points - b.points)[0] || others.filter((r) => r.points > me.points).sort((a, b) => a.points - b.points)[0];
  if (!above) return { kind: 'start' };
  return { kind: 'chase', target, need: above.points - me.points + 1 };
}
