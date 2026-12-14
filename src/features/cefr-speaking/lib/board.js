// S21 Leaderboard (spec S21, 4.5). Decided 2026-12-14 with the owner:
//   League    = the site's REAL weekly board (speaking_leaderboard() in Supabase, read only):
//               every Zinapoya learner, points from answers saved to their account.
//   Friends   = sample rows until friends exist in the database.
//   My class  = sample rows once a 6-letter class code is entered, until classes exist in the database.
// Weeks reset on Monday 00:00 Tashkent time (features/leaderboard/lib/board.js).
import { levelOf } from '../../leaderboard/lib/board.js';

/** 1 → "1st", 6 → "6th". */
export const ordinal = (n) => {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return `${n}${s[(v - 20) % 10] || s[v] || s[0]}`;
};

/** How to earn XP on the stair (spec 4.5). */
export const XP_RULES = [
  ['Pass a step', '+10'],
  ['Pass with ★★★', '+5 more'],
  ['Win a game', '+5'],
  ['Daily streak', '+5'],
  ['Mock test', '+30'],
];

/** The League board's own points rule (supabase/migrations/13): until the stair saves XP to the account. */
export const LEAGUE_RULE = '10 per answer, +5 for Part 2 and 3, +20 for the daily challenge.';

/** A real board row → the row the page draws: { rank, name, initials, level, xp, me, avatar }. */
export function fromServer(r) {
  const lv = levelOf(r.level_sum);
  return {
    rank: r.rank,
    name: r.name || '?',
    initials: initials(r.name),
    level: lv ? (lv.level === 'below' ? 'A2' : lv.level) : null,
    xp: r.points,
    me: !!r.is_me,
    avatar: r.avatar_url || null,
  };
}

export function initials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] || '?') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
}

/**
 * "You this week": my place, my XP and what it takes to pass the next person up.
 * perStep = XP for one more step (or answer). Returns null when I am not on the board.
 */
export function meSummary(rows, perStep = 10) {
  const me = rows.find((r) => r.me);
  if (!me) return null;
  const above = rows.filter((r) => !r.me && r.xp > me.xp).sort((a, b) => a.xp - b.xp)[0];
  if (!above) return { rank: me.rank, xp: me.xp, need: 0, steps: 0, top: true };
  const need = above.xp - me.xp + 1;
  return { rank: me.rank, xp: me.xp, need, steps: Math.ceil(need / perStep), top: false };
}

/** Sample rows (the design's) with the student put in by their own weekly XP. */
export function sampleBoard(others, you) {
  const rows = [...others.map(([name, level, xp]) => ({ name, level, xp, me: false })), { name: you.name, level: you.level, xp: you.xp, me: true }].sort(
    (a, b) => b.xp - a.xp || Number(b.me) - Number(a.me),
  );
  return rows.map((r, i) => ({ ...r, rank: i + 1, initials: initials(r.name), avatar: null }));
}

export const SAMPLE_FRIENDS = [
  ['Jamshid', 'B2', 260],
  ['Dilnoza', 'B1', 150],
  ['Sardor', 'B2', 132],
  ['Bobur', 'A2', 40],
];
export const SAMPLE_CLASS = [
  ['Nilufar S.', 'B1', 221],
  ['Kamola Y.', 'B1', 140],
  ['Timur B.', 'B1', 118],
  ['Lola A.', 'A2', 92],
  ['Shoxrux D.', 'B1', 75],
  ['Malika O.', 'B2', 60],
  ['Ali V.', 'A2', 22],
];

/** A class code: 6 letters or digits (spec S21). Returns the clean code or null. */
export function cleanCode(text) {
  const c = String(text || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
  return c.length === 6 ? c : null;
}
