// The Games page (spec S15). New "real-moment" games are built one at a time (`to` set = playable).
// Scenes are light vector shapes (spec: "each loads in under 200 KB"), most taken from the design.
// Classic games = the best of the site's existing games (features/games), one per exam part plus
// pronunciation and grammar; they open as they are until each gets the new look.

export const FEATURED = {
  id: 'penalty',
  name: 'Penalty Shootout',
  trains: 'Part 1.1 · quick answers',
  how: 'Answer in a full sentence before the whistle. A clear answer with a reason is a goal. One word? The keeper saves it.',
  to: 'penalty',
};

/** New games. scene: { sky, ground, shapes: [[path, fill]] }. */
export const NEW_GAMES = [
  {
    id: 'city',
    name: 'City Drive',
    trains: 'Part 2 · fluency',
    players: 'Solo',
    time: '2 min',
    to: 'city',
    how: 'Your car moves while you talk. Pause too long and it slows. Each linking word turns the next light green.',
    scene: {
      sky: '#16294A',
      ground: '#24324A',
      shapes: [
        ['M20 96V40h40v56Z M80 96V60h30v36Z M220 96V30h50v66Z M160 96V70h40v26Z', '#2C3F62'],
        ['M30 116h60l-8-14h-40Z', '#FF7A66'],
      ],
    },
  },
  {
    id: 'market',
    name: 'Market Day',
    trains: 'Part 1.1 · quick answers',
    players: 'Solo',
    time: '2 min',
    to: 'market',
    how: 'Sell at the bazaar. Buyers ask quick questions. Full answers earn coins, short ones make them walk away.',
    scene: {
      sky: '#2A2340',
      ground: '#3A3148',
      shapes: [
        ['M30 96V60h90v36Z M20 60l20-20h70l20 20Z M170 96V60h90v36Z M160 60l20-20h70l20 20Z', '#E05A62'],
        ['M140 86a8 8 0 1 0 .1 0Z', '#F7B538'],
      ],
    },
  },
  {
    id: 'harbour',
    name: 'Harbour Race',
    trains: 'Part 1.2 · comparing',
    players: 'Solo',
    time: '3 min',
    to: 'harbour',
    how: 'Race across the bay. Every comparing phrase, like “whereas” or “both”, fills your sail.',
    scene: {
      sky: '#0E2A47',
      ground: '#0B2540',
      shapes: [
        ['M200 96h70l-10 10h-50Z M233 56v40h3V56Z M236 58L256 92H236Z', '#F7B538'],
        ['M40 96h70l-10 10H50Z M73 52v44h3V52Z M76 54L100 92H76Z', '#FF7A66'],
      ],
    },
  },
  {
    id: 'tug',
    name: 'Debate Tug of War',
    trains: 'Part 3 · arguments',
    players: 'Solo',
    time: '3 min',
    to: 'tug',
    how: 'One rope, two sides. Each strong reason with “because” pulls the rope your way.',
    scene: {
      sky: '#2A1E3A',
      ground: '#3A2B2B',
      shapes: [
        ['M40 66h12v30H40Z M240 66h12v30h-12Z M50 80h194v4H50Z', '#C9D4E3'],
        ['M143 74h8v16h-8Z', '#FF7A66'],
      ],
    },
  },
  {
    id: 'interview',
    name: 'Job Interview',
    trains: 'Part 2 · telling a story',
    players: 'Solo',
    time: '3 min',
    to: 'interview',
    how: 'Sit across from the manager. Tell short stories about yourself. Past tenses and details win the job.',
    scene: {
      sky: '#1C2E3A',
      ground: '#2B3B45',
      shapes: [
        ['M70 96h150v8H70Z M80 104v14h6v-14Z M204 104v14h6v-14Z', '#C9A27A'],
        ['M100 70a10 10 0 1 0 .1 0Z M92 96v-14h18v14Z M190 64a10 10 0 1 0 .1 0Z M182 96v-20h18v20Z', '#7CC3EA'],
      ],
    },
  },
  {
    id: 'airport',
    name: 'Airport',
    trains: 'Part 1.1 · real moments',
    players: 'Solo',
    time: '2 min',
    to: 'airport',
    how: 'Check in, pass security, find your gate. Every clear answer moves you on; a missing word misses the plane.',
    scene: {
      sky: '#173A5A',
      ground: '#2A4155',
      shapes: [
        ['M40 96V58h120v38Z M50 66h20v10H50Z M80 66h20v10H80Z M110 66h20v10h-20Z', '#3B5A7A'],
        ['M190 40l70 14-8 6-62-8-6 10-8-2 4-14Z', '#F2F6FA'],
      ],
    },
  },
];

/** The best of the site's existing games (features/games/data/catalogue.js ids). */
export const CLASSIC_IDS = ['rapid', 'detective', 'story', 'debate', 'shadow', 'fix'];
/** Classics already rebuilt in the new look (they open inside this section; the others open the old page). */
export const CLASSIC_NEW = new Set(['rapid', 'detective', 'story', 'debate', 'shadow', 'fix']);
