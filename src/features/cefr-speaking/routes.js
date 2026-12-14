// Every address of the stair section in one place (spec section 3).
export const ZS = '/cefr/speaking';

export const ZS_PATHS = {
  home: ZS,
  check: `${ZS}/check`,
  checkResult: `${ZS}/check/result`,
  stair: `${ZS}/stair`,
  step: (id) => `${ZS}/step/${id}`,
  practice: `${ZS}/practice`,
  mock: `${ZS}/mock`,
  words: `${ZS}/words`,
  shelf: (id) => `${ZS}/words/${id}`,
  games: `${ZS}/games`,
  results: `${ZS}/results`,
  coach: `${ZS}/coach`,
  reminders: `${ZS}/reminders`,
  leaderboard: `${ZS}/leaderboard`,
};

/** Is this page a step, a practice question or the level check? Those hide the phone tab bar and show "← Home" instead (spec 2.2). */
export const isFocusPage = (pathname) => pathname.startsWith(`${ZS}/step/`) || pathname.startsWith(ZS_PATHS.check) || pathname.startsWith(`${ZS_PATHS.practice}/`) || pathname === `${ZS_PATHS.mock}/test` || pathname.startsWith(`${ZS_PATHS.games}/`);

/** Which side-menu item is lit for a page. */
export function sideItemFor(pathname) {
  const rest = pathname.slice(ZS.length).replace(/\/+$/, '');
  if (rest === '') return 'home';
  const first = rest.split('/')[1];
  if (first === 'step') return 'stair';
  return { stair: 'stair', practice: 'practice', mock: 'mock', words: 'words', games: 'games', results: 'results', leaderboard: 'leaderboard' }[first] || null;
}

/** Which phone tab is lit. Practice, Mock test and My stair open from Home (spec 2.2). */
export function tabFor(pathname) {
  const item = sideItemFor(pathname);
  if (item === 'words' || item === 'games') return item;
  if (item === 'leaderboard') return 'ranks';
  if (item === 'results') return 'me';
  if (item === 'home' || item === 'stair' || item === 'practice' || item === 'mock') return 'home';
  return null;
}
