// Speaking topics across all four parts (the hub's "Pick a topic" and the All questions filter).
// Each question belongs to exactly one topic. Topics are found from the words in the question
// (first matching rule wins); OVERRIDES fixes the few the words get wrong.
import { PART1_1 } from './part1_1.js';
import { PART1_2 } from './part1_2.js';
import { PART2 } from './part2.js';
import { PART3 } from './part3.js';

// Order = order of the tiles on the hub (the most used topics first).
export const TOPICS = [
  { id: 'education', label: 'Education', icon: 'school' },
  { id: 'tech', label: 'Technology', icon: 'monitor' },
  { id: 'travel', label: 'Travel', icon: 'globe' },
  { id: 'people', label: 'Family & friends', icon: 'users' },
  { id: 'nature', label: 'Nature', icon: 'leaf' },
  { id: 'health', label: 'Health & sport', icon: 'heart' },
  { id: 'work', label: 'Work & money', icon: 'briefcase' },
  { id: 'city', label: 'City life', icon: 'building' },
  { id: 'free', label: 'Free time', icon: 'star' },
  { id: 'media', label: 'Books, films & media', icon: 'book' },
  { id: 'food', label: 'Food', icon: 'utensils' },
  { id: 'society', label: 'Society', icon: 'scale' },
  { id: 'life', label: 'My life', icon: 'user' },
];

// Words → topic. Checked in this order; the first one that matches wins.
const RULES = [
  ['tech', /\b(phone|phones|internet|online|computer|technolog|ai\b|robot|social media|video game|gadget|app|screen|digital|selfie|camera|e-?book)/],
  ['education', /\b(school|student|teacher|universit|study|studying|learn|exam|education|homework|lesson|class|uniform|course|knowledge|skill)/],
  ['travel', /\b(travel|trip|tourism|tourist|holiday|abroad|plane|train|transport|journey|visit|vacation|fuel|car|cars|bike|bicycle|museum)/],
  ['health', /\b(health|sport|sports|exercise|fitness|doctor|hospital|obesity|diet|gym|running|football|medicine|healthy|play outside|playing outside)/],
  ['food', /\b(food|meal|eat|eating|cook|cooking|restaurant|drink|breakfast|dinner|lunch|tea|coffee|fast food)/],
  ['nature', /\b(nature|environment|animal|animals|zoo|pollution|climate|green|tree|park|countryside|weather|season|garden|plastic|recycl|space)/],
  ['work', /\b(work|job|jobs|office|career|money|salary|business|shopping|market|sales|discount|rich|economy|tax|price|cost|buy|advertis)/],
  ['city', /\b(city|cities|town|hometown|house|flat|accommodation|neighbo|live in|building|street|home)/],
  ['media', /\b(book|books|read|reading|film|films|movie|movies|cinema|music|musical|concert|news|newspaper|television|tv|art|photograph)/],
  ['people', /\b(family|friend|friends|parent|parents|mother|father|brother|sister|child|children|relative|grandparent|person|people you|trust|secret|disagreement|argue)/],
  ['free', /\b(free time|hobby|hobbies|weekend|game|games|play|party|celebrat|fun|relax|holidays?)/],
  ['society', /\b(society|government|law|ban|banned|should be|tradition|culture|cultural|country|rule|older people|younger people|equal|women|men)/],
];

// Hand fixes, where the first matching word points the wrong way.
const OVERRIDES = {
  'p11-01': 'life', // Tell me about yourself
  'p11-09': 'life', // favourite number
  'p11-10': 'life', // favourite colour
  'p11-23': 'travel', // how you go to work or school
  'p11-25': 'health', // running in the morning
  'p11-36': 'free', // what you do at home
  'p11-45': 'nature', // pets
  'p11-57': 'media', // advertisements
  'p12-16': 'free', // indoor vs outdoor play
  'p12-24': 'people', // making friends
  'p12-25': 'city', // city vs countryside
  'p3-08': 'education', // libraries
  'p3-16': 'nature', // owning a pet
  'p3-17': 'education', // one global language
  'p2-t1': 'life', // Being honest
  'p2-t2': 'life', // An achievement
  'p2-t3': 'people', // A piece of advice (family or friends)
  'p2-t4': 'work', // A difficult task
  'p2-t5': 'life', // An independent decision
  'p2-t6': 'life', // A failure
  'p2-p04': 'life', // A critical decision
  'p2-p06': 'life', // A great goal
  'p2-p08': 'life', // Feeling happy
  'p2-p10': 'society', // A traditional occasion
  'p2-p11': 'society', // A family tradition
  'p2-p12': 'life', // Taking a risk
  'p2-p13': 'life', // A new environment
  'p2-p16': 'education', // A new skill
};

// Part 1.1 already came sorted into 6 groups; used when no word matches.
const P11_GROUP = { me: 'people', home: 'city', daily: 'life', food: 'food', free: 'free', media: 'media' };

const textOf = {
  '1.1': (q) => q.text,
  '1.2': (q) => `${q.title}. ${q.q5} ${q.q6}`,
  2: (q) => `${q.title}. ${q.questions.join(' ')}`,
  3: (q) => q.statement,
};

function findTopic(part, q) {
  if (OVERRIDES[q.id]) return OVERRIDES[q.id];
  const text = ` ${textOf[part](q).toLowerCase()} `;
  const hit = RULES.find(([, re]) => re.test(text));
  if (hit) return hit[0];
  if (part === '1.1') return P11_GROUP[q.topic] || 'life';
  return 'life';
}

/** Every question of every part, with its topic: { part, id, text, topic }. */
export const ALL_QUESTIONS = [
  ...PART1_1.map((q) => ({ part: '1.1', id: q.id, text: q.text, topic: findTopic('1.1', q) })),
  ...PART1_2.map((q) => ({ part: '1.2', id: q.id, text: `Compare: ${q.title.toLowerCase()}`, title: q.title, topic: findTopic('1.2', q) })),
  ...PART2.map((q) => ({ part: '2', id: q.id, text: q.questions[0], title: q.title, topic: findTopic('2', q) })),
  ...PART3.map((q) => ({ part: '3', id: q.id, text: q.statement, topic: findTopic('3', q) })),
];

export const TOPIC_COUNT = Object.fromEntries(TOPICS.map((t) => [t.id, ALL_QUESTIONS.filter((q) => q.topic === t.id).length]));
export const topicById = (id) => TOPICS.find((t) => t.id === id);
