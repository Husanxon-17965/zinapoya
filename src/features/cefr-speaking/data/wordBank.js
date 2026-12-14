// The word shelves of S14 (spec: Topic words, Most tested, Phrasal verbs, Idioms, Structures,
// Linking words, Collocations, Saved). Every word is a WordItem (spec 5):
//   { id, shelf, text, meaning, example, tip?, level, parts, topic? }
// Sources: the stair steps' own words (stepContent.js), the site's speaking word bank
// (features/words/data/vocab.js), the writing phrasal verbs, and the lists written below.
// A word sits on one shelf only; the first source wins (the stair words have the best tips).
import { VOCAB } from '../../words/data/vocab.js';
import { PHRASAL_VERBS } from '../../writing/words/phrasalVerbs.js';
import { WORD_SETS } from './stepContent.js';

/** The 8 shelves in screen order. `size` is filled in below from the real lists. */
export const SHELVES = [
  { id: 'topic', name: 'Topic words', line: 'Travel, work, technology… {n} topics', colour: '#B9B0FF', icon: 'book' },
  { id: 'mostTested', name: 'Most tested', line: 'The words examiners hear most', colour: '#FFC928', icon: 'star', tag: 'Exam' },
  { id: 'phrasal', name: 'Phrasal verbs', line: 'look forward to, put off, come up with', colour: '#FF9F90', icon: 'arrow' },
  { id: 'idiom', name: 'Idioms', line: 'Short, natural, safe to use', colour: '#5EEAD4', icon: 'chat' },
  { id: 'structure', name: 'Structures', line: 'Patterns that lift your score', colour: '#F7B538', icon: 'lines' },
  { id: 'linking', name: 'Linking words', line: 'however, whereas, as a result', colour: '#7CC3EA', icon: 'link' },
  { id: 'collocation', name: 'Collocations', line: 'make a decision, heavy traffic', colour: '#FF8A80', icon: 'list' },
  { id: 'saved', name: 'Saved', line: 'Words you starred in feedback', colour: '#93B3B0', icon: 'bookmark' },
];

// Which exam parts a topic is most useful for.
const TOPIC_PARTS = {
  education: ['1.1', '3'],
  technology: ['3'],
  environment: ['3'],
  travel: ['2'],
  food: ['1.1'],
  work: ['1.2', '3'],
  family: ['2'],
  shopping: ['1.2'],
  media: ['1.1'],
  sport: ['1.1'],
  culture: ['2'],
  city: ['1.2'],
};

const slug = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
const item = (shelf, text, meaning, example, tip, parts = ['1.1', '2', '3'], extra = {}) => ({
  id: `${shelf}:${slug(text)}`,
  shelf,
  text,
  meaning,
  example,
  tip,
  level: 'B1',
  parts,
  ...extra,
});

// ---- Lists written for this section ----

const LINKING = [
  ['however', 'used to add an idea that is different from the one before', 'The city is beautiful. However, it is very expensive.', 'Start a new sentence with it, then a comma.', ['1.2', '3']],
  ['although', 'used to say something is true, even if another thing is also true', 'Although it was raining, we went for a walk.', 'One sentence, two parts: Although A, B.', ['2', '3']],
  ['on the one hand', 'used to give the first side of an idea', 'On the one hand, online lessons are cheap.', 'Pair it with “on the other hand”.', ['3']],
  ['as a result', 'used to show what happened because of something', 'I practised every day. As a result, my score went up.', 'Good for Part 2 stories and Part 3 effects.', ['2', '3']],
  ['in addition', 'used to add one more point', 'In addition, public transport is cheaper than a car.', 'A little more formal than “also”.', ['3']],
  ['for instance', 'used to give an example', 'Some jobs are disappearing, for instance cashiers.', 'Same as “for example”. Use both to sound varied.', ['1.1', '3']],
  ['therefore', 'used to say “so” in a more formal way', 'Cars pollute the air; therefore, cities limit them.', 'Say it after a full stop or a semicolon.', ['3']],
  ['because of', 'used before a noun to give the reason', 'We stayed at home because of the snow.', 'because + sentence · because of + noun.', ['1.1', '2']],
  ['as soon as', 'immediately when something happens', 'As soon as I got home, I called my mum.', 'Great for telling a story in order.', ['2']],
  ['while', 'during the time that; or to compare two things', 'I listen to podcasts while I cook.', 'For comparing, “whereas” sounds stronger.', ['1.1', '1.2']],
  ['in my opinion', 'used to give your own view', 'In my opinion, students should wear uniforms.', 'Use it once; then try “Personally, I think…”.', ['3']],
  ['to sum up', 'used to start a short ending', 'To sum up, both sides have good points.', 'Use it in the last 15 seconds of Part 3.', ['3']],
  ['what is more', 'used to add a stronger point', 'The flat is cheap. What is more, it is near the metro.', 'Natural in speaking; sounds confident.', ['3']],
  ['in the end', 'finally, after a long time or many changes', 'In the end, we found the hotel.', 'Not the same as “at the end of the film”.', ['2']],
  ['unlike', 'different from', 'Unlike my brother, I prefer quiet places.', 'Good for Part 1.2 comparisons.', ['1.2']],
  ['even though', 'a stronger “although”', 'Even though I was tired, I finished the project.', 'Stress “even” to sound natural.', ['2', '3']],
  ['for this reason', 'because of what I just said', 'Buses are often late. For this reason, I cycle.', 'Links a reason to a choice.', ['3']],
  ['first of all', 'used before the first point', 'First of all, it saves a lot of time.', 'Then: secondly… finally…', ['3']],
];

const COLLOCATIONS = [
  ['make a decision', 'to choose what to do after thinking', 'It took me a week to make a decision about the job.', 'Not “do a decision”.', ['2']],
  ['heavy traffic', 'a lot of cars on the road', 'There is always heavy traffic in the city centre at 6 pm.', 'Not “strong traffic” or “big traffic”.', ['1.2', '3']],
  ['take a break', 'to stop working or studying for a short time', 'I take a break every hour when I study.', 'Not “make a break”.', ['1.1']],
  ['pay attention to', 'to watch or listen carefully', 'Our teacher asked us to pay attention to the pronunciation.', 'Not “give attention to”.', ['1.1', '2']],
  ['spend time', 'to use time doing something', 'I spend a lot of time reading on the bus.', 'spend time + -ing: spend time reading.', ['1.1']],
  ['have a good time', 'to enjoy yourself', 'We had a great time at the wedding.', 'Not “pass a good time”.', ['2']],
  ['do my best', 'to try as hard as I can', 'I always do my best in exams.', 'Not “make my best”.', ['1.1', '2']],
  ['save money', 'to keep money and not spend it', 'I cook at home to save money.', 'Also: save time, save energy.', ['1.1', '3']],
  ['catch a cold', 'to become ill with a cold', 'I caught a cold after the football match in the rain.', 'Past form: caught.', ['2']],
  ['fast food', 'quick, ready meals like burgers', 'Fast food is cheap, but it is not very healthy.', 'Not “quick food”.', ['1.1', '3']],
  ['a strong opinion', 'a view you feel sure about', 'My father has strong opinions about politics.', 'Also: strongly agree, strongly disagree.', ['3']],
  ['raise awareness', 'to help people know about a problem', 'Schools should raise awareness of recycling.', 'A Part 3 favourite.', ['3']],
  ['a waste of time', 'something that is not useful', 'Some meetings are a waste of time.', 'Also: a waste of money.', ['3']],
  ['keep in touch', 'to keep talking or writing to someone', 'I keep in touch with my school friends online.', 'Opposite: lose touch.', ['1.1', '2']],
  ['take responsibility', 'to accept that something is your job or your fault', 'Teenagers should take responsibility for their choices.', 'take responsibility for + noun / -ing.', ['3']],
  ['make friends', 'to start a friendship', 'It is easy to make friends at university.', 'Not “find friends” in this meaning.', ['2']],
  ['earn a living', 'to make the money you need to live', 'My uncle earns a living as a taxi driver.', 'Not “win a living”.', ['1.2', '3']],
  ['a healthy lifestyle', 'a way of living that keeps you well', 'Sport is part of a healthy lifestyle.', 'Also: an active lifestyle.', ['1.1', '3']],
];

const MOST_TESTED = [
  ['advantage', 'a good side of something', 'The main advantage of living in a city is the jobs.', 'Opposite: disadvantage. Say: ad-VAN-tij.', ['1.2', '3']],
  ['opportunity', 'a chance to do something good', 'Studying abroad gives young people a great opportunity.', 'an opportunity to + verb.', ['3']],
  ['experience', 'something that happened to you; or skill from doing a job', 'It was the best experience of my life.', 'Uncountable for skill: “a lot of experience”.', ['2']],
  ['environment', 'the natural world around us; or the place where you live or work', 'We should protect the environment.', 'Say: en-VY-run-ment.', ['3']],
  ['improve', 'to get better, or make something better', 'I want to improve my speaking.', 'Noun: improvement.', ['1.1', '3']],
  ['benefit', 'a good result or help you get from something', 'Exercise has many benefits for your health.', 'benefit from + noun.', ['3']],
  ['affect', 'to change or have an effect on something', 'Social media affects how teenagers feel.', 'affect = verb, effect = noun.', ['3']],
  ['convenient', 'easy and useful for you', 'Online shopping is very convenient.', 'Say: kun-VEE-nee-ent.', ['1.2', '3']],
  ['generation', 'all the people born at about the same time', 'The younger generation uses phones for everything.', 'Good for Part 3 “in the past / now”.', ['3']],
  ['issue', 'a problem or topic people talk about', 'Traffic is a big issue in my city.', 'More neutral than “problem”.', ['3']],
  ['necessary', 'needed', 'Is it necessary to learn a second language?', 'One c, double s: ne-ce-ss-ary.', ['3']],
  ['prefer', 'to like one thing more than another', 'I prefer trains to planes.', 'prefer A to B · prefer + -ing.', ['1.1', '1.2']],
  ['influence', 'the power to change how someone thinks or acts', 'My teacher had a big influence on me.', 'influence on someone.', ['2', '3']],
  ['independent', 'able to do things without help', 'Living alone made me more independent.', 'Noun: independence.', ['2', '3']],
  ['crowded', 'full of people', 'The metro is always crowded in the morning.', 'Good for Part 1.2 pictures.', ['1.2']],
  ['modern', 'new and using the latest ideas', 'Modern technology makes life easier.', 'Opposite: traditional.', ['1.2', '3']],
  ['traditional', 'old and passed down over many years', 'We wear traditional clothes at weddings.', 'Noun: tradition.', ['2', '1.2']],
  ['achieve', 'to reach a goal after hard work', 'I achieved my goal of running 10 km.', 'Noun: achievement.', ['2']],
  ['healthy', 'good for your body, or well', 'I try to eat healthy food.', 'Opposite: unhealthy.', ['1.1', '3']],
  ['pollution', 'dirty air, water or land', 'Air pollution is a serious problem in big cities.', 'Verb: pollute.', ['3']],
  ['afford', 'to have enough money for something', 'Many young people cannot afford a flat.', 'can’t afford + noun / to + verb.', ['3']],
  ['skill', 'something you can do well because you learned it', 'Cooking is a useful skill.', 'Also: soft skills, language skills.', ['2', '3']],
  ['comfortable', 'pleasant to use or be in', 'Trains are more comfortable than buses.', 'Say it with 3 sounds: KUMF-tuh-bul.', ['1.2']],
  ['purpose', 'the reason why something is done', 'The purpose of the trip was to visit my grandparents.', 'on purpose = not by accident.', ['2']],
  ['nowadays', 'at the present time, compared with the past', 'Nowadays, most people pay by card.', 'Good first word in Part 3.', ['3']],
  ['society', 'people living together in a country or group', 'Technology has changed our society.', 'Say: suh-SY-uh-tee.', ['3']],
];

const STRUCTURE_SHELF_TIP = 'Build your own sentence with this pattern.';

function build() {
  const out = [];
  const seen = new Set();
  const add = (w) => {
    // Same word written two ways ("cut down (on)", "It depends on …") counts once.
    const key = slug(w.text.replace(/[()…]/g, ' '));
    if (seen.has(key) || seen.has(w.id)) return;
    seen.add(key);
    seen.add(w.id);
    out.push(w);
  };

  // 1. The stair steps' own words (each has its shelf already).
  for (const list of Object.values(WORD_SETS)) for (const w of list) add({ ...w, id: `${w.shelf}:${slug(w.text)}` });

  // 2. Lists written for this section.
  for (const [text, m, ex, tip, parts] of MOST_TESTED) add(item('mostTested', text, m, ex, tip, parts));
  for (const [text, m, ex, tip, parts] of LINKING) add(item('linking', text, m, ex, tip, parts));
  for (const [text, m, ex, tip, parts] of COLLOCATIONS) add(item('collocation', text, m, ex, tip, parts));

  // 3. The site's speaking word bank: topic words, phrasal verbs, phrases, structures, idioms.
  for (const topic of VOCAB) {
    const parts = TOPIC_PARTS[topic.id] || ['1.1', '2', '3'];
    const name = topic.title.split(' & ')[0].toLowerCase();
    for (const w of topic.words) {
      const shelf = w.pos === 'phrasal verb' ? 'phrasal' : w.pos === 'phrase' ? 'collocation' : 'topic';
      add(item(shelf, w.word, w.meaning, w.example, w.pos.replace(/^./, (c) => c.toUpperCase()), parts, { topic: name }));
    }
    for (const s of topic.structures) add(item('structure', s.pattern, `Use it to ${s.meaning}.`, s.example, STRUCTURE_SHELF_TIP, parts, { topic: name }));
    for (const i of topic.idioms) add(item('idiom', i.idiom, i.meaning, i.example, undefined, parts, { topic: name }));
  }

  // 4. Phrasal verbs from the writing section (with the common slip as the tip).
  for (const p of PHRASAL_VERBS) add(item('phrasal', p.verb, p.meaning, p.example, `Not “${p.mistake.wrong}” → “${p.mistake.right}”`, ['1.1', '2', '3']));

  return out;
}

/** Every word of every shelf (not Saved: that one is the student's own list). */
export const WORDS = build();
export const WORDS_BY_ID = new Map(WORDS.map((w) => [w.id, w]));
const BY_TEXT = new Map(WORDS.map((w) => [w.text.toLowerCase(), w]));

/** The words on one shelf. Saved = the student's starred words (texts), in the order they were saved. */
export function shelfWords(shelfId, savedTexts = []) {
  if (shelfId === 'saved') {
    return savedTexts.map(
      (text) => BY_TEXT.get(text.toLowerCase()) || item('saved', text, 'A word you saved from your feedback.', `Try it in your next answer: “…${text}…”`, undefined),
    );
  }
  return WORDS.filter((w) => w.shelf === shelfId);
}

/** The bank's copies of a stair block's "Learn words" step words (block 0 → step 1, 1 → step 9…). */
export function stairBlockWords(blockIndex) {
  return (WORD_SETS[blockIndex * 8 + 1] || []).map((w) => WORDS_BY_ID.get(`${w.shelf}:${slug(w.text)}`)).filter(Boolean);
}

/** How many topics the Topic shelf covers (for its one line). */
export const TOPIC_COUNT = VOCAB.length;
