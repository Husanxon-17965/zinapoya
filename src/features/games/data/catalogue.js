// Every speaking game, for the Games page (design 11) and each game's header.
// shape: the prism-like badge (pentagon | hexagon | circle). tone: its colour.
// best(top score row, t) → a short "Best: …" text from the saved scores (score + detail).
export const GAMES = [
  // New in the December 2026 redesign
  { id: 'wheel', to: '/games/wheel', icon: 'target', shape: 'circle', tone: 'amber', trains: 'New words', name: 'Idea wheel', text: 'Spin a topic, get 3 words, then speak for 30 seconds and use all three.', time: '1 min', best: (g, t) => t('{n} / 3 words', { n: g.detail?.used ?? 0 }) },
  { id: 'fix', to: '/games/fix', icon: 'pen', shape: 'circle', tone: 'peach', trains: 'Grammar', name: 'Fix the sentence', text: 'Hear a sentence with a mistake. Say the correct one.', time: '2 min', best: (g) => `${g.detail?.right ?? 0} / ${g.detail?.total ?? 10}` },
  { id: 'shadow', to: '/games/shadow', icon: 'speaker', shape: 'hexagon', tone: 'coral', trains: 'Pronunciation', name: 'Shadowing studio', text: 'Listen to a sentence, then say it the same way, at the same speed.', time: '3 min', best: (g, t) => t('{n}% match', { n: g.detail?.match ?? 0 }) },
  { id: 'speed', to: '/games/speed', icon: 'clock', shape: 'pentagon', tone: 'rose', trains: 'Fluency', name: 'Speed talk', text: 'One minute, no stopping. Every long pause costs a life.', time: '1 min', best: (g, t) => t('{n} long pauses', { n: g.detail?.pauses ?? 0 }) },
  { id: 'rapid', to: '/games/rapid', icon: 'arrow-right', shape: 'hexagon', tone: 'green', trains: 'Quick answers', name: 'Rapid fire', text: '10 Part 1.1 questions, 10 seconds each. Answer fast, in full sentences.', time: '2 min', best: (g) => `${g.detail?.answered ?? 0} / 10` },
  { id: 'detective', to: '/games/detective', icon: 'search', shape: 'circle', tone: 'amber', trains: 'Comparing', name: 'Picture detective', text: 'Look at two exam pictures and say 5 differences between them.', time: '2 min', best: (g) => `${g.detail?.found ?? 0} / 5` },
  // Games the site already had
  { id: 'sprint', to: '/games/sprint', icon: 'flame', shape: 'pentagon', tone: 'green', trains: 'Vocabulary', name: 'Word sprint', text: 'Answer a question for 1 minute and use as many topic words as you can.', time: '1 min', best: (g, t) => t('{n} topic words', { n: g.detail?.hits ?? 0 }) },
  { id: 'quiz', to: '/games/quiz', icon: 'star', shape: 'hexagon', tone: 'amber', trains: 'Vocabulary', name: 'Word quiz', text: 'A fast quiz on topic words and idioms. Build combos, keep your 3 lives.', time: '3 min', best: (g) => `${g.detail?.correct ?? 0} / ${g.detail?.total ?? 0}` },
  { id: 'pronounce', to: '/games/pronounce', icon: 'mic', shape: 'circle', tone: 'coral', trains: 'Pronunciation', name: 'Say it right', text: 'Hear a word, say it, and see which sounds were clear. TH, W/V and more.', time: '3 min' },
  { id: 'roulette', to: '/games/roulette', part: '1.1', icon: 'refresh', shape: 'pentagon', tone: 'peach', trains: 'Part 1.1', name: 'Question roulette', text: 'Spin for a real exam question. Answer with a reason and an example.', time: '1 min' },
  { id: 'bingo', to: '/games/bingo', part: '1.2', icon: 'image', shape: 'hexagon', tone: 'rose', trains: 'Part 1.2', name: 'Linker bingo', text: 'Compare two pictures. Every comparing phrase you say fills a square.', time: '2 min', best: (g) => `${g.detail?.count ?? 0} / 9` },
  { id: 'story', to: '/games/story', part: '2', icon: 'book', shape: 'circle', tone: 'green', trains: 'Part 2', name: 'Story builder', text: 'Plan a story in 6 quick steps, then tell it. Past-tense verbs score.', time: '3 min', best: (g, t) => t('{n} past verbs', { n: g.detail?.verbs ?? 0 }) },
  { id: 'debate', to: '/games/debate', part: '3', icon: 'scale', shape: 'pentagon', tone: 'coral', trains: 'Part 3', name: 'Debate arena', text: 'Sort the arguments, get a side, then defend it with linking words.', time: '3 min', best: (g, t) => t('{n} linking phrases', { n: g.detail?.linkers ?? 0 }) },
];

export const findGame = (id) => GAMES.find((g) => g.id === id);

/** Daily goal on the Games page: play this many games today. */
export const DAILY_GAMES = 3;
