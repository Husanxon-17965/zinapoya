// Mock data for the stair section (spec section 5), so every screen can be clicked through
// before a real backend or AI is connected. Shapes follow the spec's TypeScript types.

const inDays = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
};

/** UserSpeaking (spec 5). */
export const MOCK_USER = {
  userId: 'mock-user',
  name: 'Husan',
  level: 'B1',
  score: 44, // 0..75
  goal: 'B2',
  examDate: inDays(63), // "exam in 9 weeks"
  minutesPerDay: 10,
  streak: 4,
  lastPracticeDate: inDays(-1),
  xpWeek: 185,
  leagueId: 'teal',
  classCode: undefined,
};

/** The B1 → B2 stair: 3 blocks of 8 (spec S18). Titles and parts follow the design. */
export const MOCK_BLOCKS = [
  {
    id: 'b1',
    title: 'Block 1 · Daily life',
    partFocus: 'Part 1.1 and 1.2',
    titles: ['Daily routine words', 'Your typical day', 'Market Day', 'Morning, evening', 'Because + example', 'Office or home', 'Your “the” slips', 'Checkpoint 1'],
    parts: ['1.1', '1.1', '1.1', '1.1', '1.2', '1.2', 'all', 'all'],
  },
  {
    id: 'b2',
    title: 'Block 2 · Stories and places',
    partFocus: 'Part 2',
    titles: ['Travel words', 'A new place', 'City Drive', 'Story sounds', 'Past tenses that score', 'A family tradition', 'Your tense slips', 'Checkpoint 2'],
    parts: ['2', '2', '2', '2', '2', '2', 'all', 'all'],
  },
  {
    id: 'b3',
    title: 'Block 3 · Opinions',
    partFocus: 'Part 3',
    titles: ['Technology words', 'Will AI take our jobs?', 'Debate Tug of War', 'Linking rhythm', 'On the one hand…', 'Cars in cities', 'Your linking slips', 'Stair test · B2'],
    parts: ['3', '3', '3', '3', '3', '3', 'all', 'all'],
  },
];

/** Steps 1–8 passed (block 1 done), 19 stars. Step 9 is next. */
export const MOCK_PROGRESS = Object.fromEntries(
  [3, 2, 3, 3, 2, 2, 1, 3].map((stars, i) => [i + 1, { passed: true, stars, tries: stars === 1 ? 2 : 1 }]),
);

/** Exam-part practice progress for the three route cards on Home (spec S04). */
export const MOCK_ROUTES = [
  { part: '1', name: 'Short questions + pictures', done: 4, total: 8, next: 'Daily routine' },
  { part: '2', name: 'Tell a story', done: 2, total: 6, next: 'A trip you remember' },
  { part: '3', name: 'Argue a point', done: 1, total: 6, next: 'Technology' },
];

/** What the student did today (Home, top right). */
export const MOCK_TODAY = { step: false, game: false, words: true };

// Small numbers for the menus until those screens exist.
export const MOCK_COUNTS = {
  practiceQuestions: 138, // the site's real question bank: 75 + 26 + 22 + 15
  mockMinutes: 15,
  notifications: 2,
};
