import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ExamRunner from '../../speaking/components/ExamRunner.jsx';
import { VOCAB, findTopic } from '../../words/data/vocab.js';
import { pick, shuffle } from '../../../shared/lib/steps.js';
import { saidWord } from '../../../shared/lib/text.js';
import { sfx } from '../../../shared/lib/sound.js';
import { countWords } from '../../speaking/lib/metrics.js';
import GameResult from '../components/GameResult.jsx';
import GameShell from '../components/GameShell.jsx';
import { Button, Chip } from '../../speaking/ui/controls.jsx';
import { useT } from '../../../i18n/index.js';

const TARGETS = 9;

function newRound(topicId) {
  const topic = findTopic(topicId) || pick(VOCAB);
  const question = pick(topic.questions);
  return {
    topic,
    targets: shuffle(topic.words).slice(0, TARGETS),
    step: {
      part: '1.1',
      questionId: `sprint-${topic.id}`,
      questionText: `${question} (Word Sprint: use topic words about ${topic.title})`,
      label: 'Word Sprint',
      prompt: question,
      tts: question,
      prep: 15,
      speak: 60,
    },
  };
}

// Word chips that light up (with a pop) as the student says them.
function SprintBoard({ targets, text, live }) {
  const t = useT();
  const hits = targets.filter((w) => saidWord(text, w.word)).map((w) => w.word);
  const prev = useRef(new Set());
  useEffect(() => {
    if (!live) return;
    const fresh = hits.filter((h) => !prev.current.has(h));
    if (fresh.length) {
      sfx(prev.current.size + fresh.length === TARGETS ? 'win' : 'pop');
      fresh.forEach((h) => prev.current.add(h));
    }
  }, [hits.join('|'), live]);

  return (
    <div className="sprint">
      <div className="sprint__score">
        <strong>{hits.length}</strong>/{targets.length} · {hits.length * 100} {t('pts')}
      </div>
      <div className="sprint__chips">
        {targets.map((w) => {
          const on = hits.includes(w.word);
          return (
            <span key={w.word} className={`sprint-chip ${on ? 'sprint-chip--on' : ''}`} title={w.meaning}>
              {w.emoji} {w.word}
            </span>
          );
        })}
      </div>
    </div>
  );
}

function SprintResult({ round, transcript, onAgain }) {
  const t = useT();
  const hits = round.targets.filter((w) => saidWord(transcript, w.word));
  const words = countWords(transcript);
  const score = hits.length * 100 + Math.min(words, 150) * 2;
  const stars = hits.length >= 7 ? 3 : hits.length >= 5 ? 2 : hits.length >= 2 ? 1 : 0;
  return (
    <GameResult game="sprint" score={score} stars={stars} title={t('{a} of {b} topic words', { a: hits.length, b: round.targets.length })} detail={{ topic: round.topic.id, hits: hits.length, words }}>
      <p className="gm-muted">{transcript ? t('You said {n} words in total.', { n: words }) : t('We could not get the words of your answer, so the topic words could not be counted.')}</p>
      <SprintBoard targets={round.targets} text={transcript} live={false} />
      <div className="gm-btns">
        <Button icon="refresh" onClick={onAgain}>
          {t('Sprint again')}
        </Button>
        <Button kind="secondary" icon="book" to={`/vocab/${round.topic.id}`}>
          {t('Learn these words')}
        </Button>
      </div>
    </GameResult>
  );
}

export default function WordSprint() {
  const t = useT();
  const [params] = useSearchParams();
  const [round, setRound] = useState(() => newRound(params.get('topic')));
  const [n, setN] = useState(0);

  const again = () => {
    setRound(newRound(round.topic.id));
    setN(n + 1);
  };

  return (
    <GameShell id="sprint" how={t('Answer the question for 1 minute and use as many topic words as you can. Every topic word you say gives you 100 points!')}>
      <div className="gm-chiprow">
        {VOCAB.map((tp) => (
          <Chip
            key={tp.id}
            selected={round.topic.id === tp.id}
            onClick={() => {
              sfx('click');
              setRound(newRound(tp.id));
              setN(n + 1);
            }}
          >
            {t(tp.title.split(/ & |, /)[0])}
          </Chip>
        ))}
      </div>
      <ExamRunner
        key={n}
        steps={[round.step]}
        mode="game"
        title={t(round.topic.title)}
        hideNotes
        intro={
          <>
            <p className="roulette__chosen">“{round.step.prompt}”</p>
            <p className="muted">{t('Try to use these words:')}</p>
            <SprintBoard targets={round.targets} text="" live={false} />
          </>
        }
        liveExtra={(text, phase) => <SprintBoard targets={round.targets} text={text} live={phase === 'speak'} />}
        renderExtra={(results) => <SprintResult round={round} transcript={results[0].row.transcript || ''} onAgain={again} />}
      />
    </GameShell>
  );
}
