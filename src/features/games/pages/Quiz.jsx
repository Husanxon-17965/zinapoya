import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { VOCAB, findTopic } from '../../words/data/vocab.js';
import { shuffle } from '../../../shared/lib/steps.js';
import { findTerm } from '../../../shared/lib/text.js';
import { sfx } from '../../../shared/lib/sound.js';
import { speak } from '../../../shared/lib/speech.js';
import GameShell from '../components/GameShell.jsx';
import { useT } from '../../../i18n/index.js';
import { Button, Chip, IconButton } from '../../speaking/ui/controls.jsx';
import SpIcon from '../../speaking/ui/Icon.jsx';
import GameResult from '../components/GameResult.jsx';

const QUESTIONS = 10;
const SECONDS = 15;
const LIVES = 3;

function makeQuestions(topicId) {
  const topics = topicId ? [findTopic(topicId)] : VOCAB;
  const words = topics.flatMap((t) => t.words.map((w) => ({ ...w, topic: t })));
  const idioms = topics.flatMap((t) => t.idioms);
  const allWords = VOCAB.flatMap((t) => t.words);
  const allIdioms = VOCAB.flatMap((t) => t.idioms);

  const wrongWords = (w, from) => shuffle((from.length >= 4 ? from : allWords).filter((x) => x.word !== w.word)).slice(0, 3).map((x) => x.word);

  const qs = [];
  const usedWords = shuffle(words);
  for (const w of usedWords) {
    if (qs.length >= QUESTIONS) break;
    const sameTopic = w.topic.words;
    const kind = Math.random();
    if (kind < 0.45) {
      const hit = findTerm(w.example, w.word);
      if (hit) {
        qs.push({
          type: 'gap',
          emoji: w.emoji,
          title: 'Fill the gap',
          prompt: `${w.example.slice(0, hit[0])}_____${w.example.slice(hit[1])}`,
          answer: w.word,
          options: shuffle([w.word, ...wrongWords(w, sameTopic)]),
          explain: w.example,
        });
        continue;
      }
    }
    qs.push({
      type: 'meaning',
      emoji: w.emoji,
      title: 'Which word means…',
      prompt: `“${w.meaning}”`,
      answer: w.word,
      options: shuffle([w.word, ...wrongWords(w, sameTopic)]),
      explain: w.example,
    });
  }
  // Swap 2–3 questions for idioms to keep it surprising.
  const idiomCount = Math.min(3, idioms.length);
  shuffle(idioms)
    .slice(0, idiomCount)
    .forEach((d, i) => {
      const wrong = shuffle(allIdioms.filter((x) => x.idiom !== d.idiom)).slice(0, 3).map((x) => x.meaning);
      qs[QUESTIONS - 1 - i * 3] = {
        type: 'idiom',
        emoji: d.emoji,
        title: 'What does this idiom mean?',
        prompt: `“${d.idiom}”`,
        answer: d.meaning,
        options: shuffle([d.meaning, ...wrong]),
        explain: d.example,
      };
    });
  return qs.slice(0, QUESTIONS);
}

function multiplier(streak) {
  return Math.min(3, 1 + Math.floor(streak / 3) * 0.5);
}

export default function Quiz() {
  const t = useT();
  const [params] = useSearchParams();
  const [topicId, setTopicId] = useState(params.get('topic') || '');
  const [stage, setStage] = useState('menu'); // menu | play | end
  const [qs, setQs] = useState([]);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState(null);
  const [left, setLeft] = useState(SECONDS);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(LIVES);
  const [streak, setStreak] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [popup, setPopup] = useState(null);
  const [games, setGames] = useState(0);
  const timer = useRef(null);

  const q = qs[i];
  const topic = topicId ? findTopic(topicId) : null;

  function start() {
    sfx('start');
    setQs(makeQuestions(topicId));
    setI(0);
    setScore(0);
    setLives(LIVES);
    setStreak(0);
    setCorrect(0);
    setPicked(null);
    setLeft(SECONDS);
    setGames((n) => n + 1);
    setStage('play');
  }

  // Countdown for each question.
  useEffect(() => {
    if (stage !== 'play' || picked !== null) return undefined;
    const endsAt = Date.now() + SECONDS * 1000;
    setLeft(SECONDS);
    let last = SECONDS;
    timer.current = setInterval(() => {
      const s = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
      if (s !== last) {
        last = s;
        setLeft(s);
        if (s > 0 && s <= 5) sfx('tick');
        if (s === 0) choose('__timeout__');
      }
    }, 200);
    return () => clearInterval(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, i, picked]);

  function choose(option) {
    if (picked !== null || !q) return;
    clearInterval(timer.current);
    setPicked(option);
    if (option === q.answer) {
      const newStreak = streak + 1;
      const gained = Math.round((100 + left * 10) * multiplier(streak));
      setScore((s) => s + gained);
      setStreak(newStreak);
      setCorrect((c) => c + 1);
      setPopup({ text: `+${gained}`, good: true, key: Date.now() });
      if (newStreak > 0 && newStreak % 3 === 0) sfx('combo');
      else sfx('correct');
    } else {
      setStreak(0);
      setLives((l) => l - 1);
      setPopup({ text: option === '__timeout__' ? t('Time!') : '−1', good: false, key: Date.now() });
      sfx('wrong');
    }
  }

  function next() {
    if (i + 1 >= qs.length || lives <= 0) {
      setStage('end');
      return;
    }
    sfx('click');
    setI(i + 1);
    setPicked(null);
  }

  const stars = useMemo(() => (correct >= 9 ? 3 : correct >= 6 ? 2 : correct >= 3 ? 1 : 0), [correct]);

  return (
    <GameShell id="quiz">
      <div className="quiz">
        {stage === 'menu' && (
          <section className="gm-stage sp-card">
            <p className="gm-big">{t('{q} questions · {s} seconds each · {l} lives', { q: QUESTIONS, s: SECONDS, l: LIVES })}</p>
            <p className="gm-muted">{t('Answer quickly for bonus points. Three right in a row starts a combo, up to ×3!')}</p>
            <p className="gm-kicker">{t('Choose a topic')}</p>
            <div className="gm-chiprow">
              <Chip selected={!topicId} onClick={() => setTopicId('')}>
                {t('All topics')}
              </Chip>
              {VOCAB.map((tp) => (
                <Chip key={tp.id} selected={topicId === tp.id} onClick={() => setTopicId(tp.id)}>
                  {t(tp.title.split(/ & |, /)[0])}
                </Chip>
              ))}
            </div>
            <div className="gm-btns">
              <Button icon="play" onClick={start}>
                {t('Play')}
              </Button>
              {topic && (
                <Button kind="secondary" icon="book" to={`/vocab/${topic.id}`}>
                  {t('Revise the words first')}
                </Button>
              )}
            </div>
          </section>
        )}

        {stage === 'play' && q && (
          <section className="gm-stage sp-card quiz-play">
            <div className="gm-row">
              <div className="gm-hearts" aria-label={t('{n} lives left', { n: Math.max(0, lives) })}>
                {Array.from({ length: LIVES }, (_, n) => (
                  <span key={n} className={n < lives ? 'is-on' : ''}>
                    <SpIcon name="heart" size={22} />
                  </span>
                ))}
              </div>
              <span className="gm-kicker">
                {i + 1} / {qs.length}
              </span>
              <span className="gm-score sp-num">
                {score} {t('pts')}
              </span>
            </div>
            <div className="gm-bar" aria-hidden="true">
              <span style={{ width: `${(left / SECONDS) * 100}%`, background: left <= 5 ? 'var(--sp-coral)' : undefined }} />
            </div>
            {streak >= 3 && <p className="gm-combo">{t('Combo ×{n}', { n: multiplier(streak) })}</p>}

            <div className="quiz-q">
              <small className="gm-kicker gm-kicker--coral">{t(q.title)}</small>
              <h2 className="gm-question">{q.prompt}</h2>
              {popup && (
                <span key={popup.key} className={`score-pop ${popup.good ? 'score-pop--good' : 'score-pop--bad'}`}>
                  {popup.text}
                </span>
              )}
            </div>

            <div className="gm-options">
              {q.options.map((o, n) => {
                const state = picked === null ? '' : o === q.answer ? 'is-right' : o === picked ? 'is-wrong' : 'is-dim';
                return (
                  <button key={o} type="button" className={`gm-option ${state}`} disabled={picked !== null} onClick={() => choose(o)}>
                    <span className="gm-option__key">{'ABCD'[n]}</span> {o}
                  </button>
                );
              })}
            </div>

            {picked !== null && (
              <div className="gm-answer">
                <p className={`gm-verdict ${picked === q.answer ? 'is-right' : 'is-wrong'}`}>{picked === q.answer ? `✓ ${t('Correct!')}` : t('The answer is “{a}”.', { a: q.answer })}</p>
                <p className="gm-sentence gm-sentence--ok">
                  “{q.explain}”
                  <IconButton icon="speaker" kind="ghost" size={34} label={t('Listen')} onClick={() => speak(q.explain)} />
                </p>
                <div className="gm-btns">
                  <Button icon="arrow-right" iconSide="right" onClick={next}>
                    {i + 1 >= qs.length || lives <= 0 ? t('See results') : t('Next')}
                  </Button>
                </div>
              </div>
            )}
          </section>
        )}

        {stage === 'end' && (
          <GameResult
            key={games}
            game="quiz"
            score={score}
            stars={stars}
            title={lives <= 0 ? t('Game over!') : stars === 3 ? t('Amazing!') : stars === 2 ? t('Great job!') : t('Good try!')}
            detail={{ topic: topicId || 'all', correct, total: qs.length }}
          >
            <p className="gm-muted">{t('{a} correct out of {b}', { a: correct, b: Math.min(i + 1, qs.length) })}</p>
            <div className="gm-btns">
              <Button icon="refresh" onClick={start}>
                {t('Play again')}
              </Button>
              <Button kind="secondary" onClick={() => setStage('menu')}>
                {t('Change topic')}
              </Button>
              {topic && (
                <Button kind="secondary" icon="book" to={`/vocab/${topic.id}`}>
                  {t('Revise words')}
                </Button>
              )}
            </div>
          </GameResult>
        )}
      </div>
    </GameShell>
  );
}
