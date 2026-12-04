import { useEffect, useRef, useState } from 'react';
import ExamRunner from '../../speaking/components/ExamRunner.jsx';
import GameResult from '../components/GameResult.jsx';
import GameShell from '../components/GameShell.jsx';
import { PART3 } from '../../speaking/data/part3.js';
import { DEBATE_LINKERS } from '../../words/data/phrases.js';
import { pick, shuffle } from '../../../shared/lib/steps.js';
import { countWords, phrasesUsed } from '../../speaking/lib/metrics.js';
import { useT } from '../../../i18n/index.js';
import { sfx } from '../../../shared/lib/sound.js';
import { Button } from '../../speaking/ui/controls.jsx';

function newRound() {
  const topic = pick(PART3);
  const cards = shuffle([...topic.for.map((t) => ({ t, side: 'for' })), ...topic.against.map((t) => ({ t, side: 'against' }))]);
  return { topic, cards, answers: {}, side: null };
}

function Linkers({ text, live = false }) {
  const used = new Set(phrasesUsed(text, DEBATE_LINKERS));
  const prev = useRef(0);
  useEffect(() => {
    if (live && used.size > prev.current) sfx(used.size % 4 === 0 ? 'combo' : 'pop');
    prev.current = used.size;
  }, [used.size, live]);
  return (
    <div className="gm-chips">
      {DEBATE_LINKERS.map((l) => (
        <span key={l} className={`gm-chip ${used.has(l) ? 'is-on' : ''}`}>
          {l}
        </span>
      ))}
    </div>
  );
}

export default function DebateArena() {
  const t = useT();
  const [game, setGame] = useState(newRound);
  const [stage, setStage] = useState('sort'); // sort | coin | speak
  const [flipping, setFlipping] = useState(false);
  const [round, setRound] = useState(0);

  const { topic, cards, answers, side } = game;
  const sorted = Object.keys(answers).length;
  const correct = cards.filter((c, i) => answers[i] === c.side).length;
  const checked = sorted === cards.length;

  function answer(i, s) {
    if (answers[i]) return;
    const next = { ...answers, [i]: s };
    sfx(cards[i].side === s ? 'correct' : 'wrong');
    if (Object.keys(next).length === cards.length) setTimeout(() => sfx('star'), 350);
    setGame({ ...game, answers: next });
  }

  function flip() {
    setFlipping(true);
    for (let t = 0; t < 1500; t += 160) setTimeout(() => sfx('flip'), t);
    setTimeout(() => {
      sfx('coin');
      setGame((g) => ({ ...g, side: Math.random() < 0.5 ? 'for' : 'against' }));
      setFlipping(false);
    }, 1600);
  }

  function restart() {
    setGame(newRound());
    setStage('sort');
    setRound(round + 1);
  }

  const sideArgs = side === 'for' ? topic.for : topic.against;
  const step = side && {
    part: '3',
    questionId: topic.id,
    questionText: `Argue ${side.toUpperCase()} the statement: "${topic.statement}" Arguments: ${sideArgs.join(' ')}`,
    label: side === 'for' ? t('Argue FOR') : t('Argue AGAINST'),
    prompt: topic.statement,
    table: { for: topic.for, against: topic.against },
    tts: `${topic.statement} Argue ${side}.`,
    prep: 30,
    speak: 60,
  };

  return (
    <GameShell id="debate" how={t('Round 1: sort the arguments into FOR and AGAINST. Round 2: a coin decides your side. Prepare for 30 seconds, then defend it for 1 minute with linking words.')}>
      {stage === 'sort' && (
        <section className="gm-stage sp-card">
          <p className="gm-kicker gm-kicker--coral">{t('Round 1 · Argument sort')}</p>
          <h2 className="gm-question">“{topic.statement}”</h2>
          <p className="gm-muted">{t('Is each argument FOR or AGAINST the statement?')}</p>
          <div className="gm-sort">
            {cards.map((c, i) => {
              const a = answers[i];
              return (
                <div key={c.t} className={`gm-sort__item ${a ? (a === c.side ? 'is-right' : 'is-wrong') : ''}`}>
                  <p>{c.t}</p>
                  <div className="gm-sort__btns">
                    <Button kind="secondary" className="gm-for" disabled={!!a} onClick={() => answer(i, 'for')}>
                      {t('For')}
                    </Button>
                    <Button kind="secondary" className="gm-against" disabled={!!a} onClick={() => answer(i, 'against')}>
                      {t('Against')}
                    </Button>
                  </div>
                  {a && <span className="gm-sort__mark">{a === c.side ? '✓' : c.side === 'for' ? t('✗ It’s FOR') : t('✗ It’s AGAINST')}</span>}
                </div>
              );
            })}
          </div>
          {checked && (
            <div className="gm-row">
              <p className="gm-big">{t('{a} of {b} correct', { a: correct, b: cards.length })}</p>
              <Button icon="arrow-right" iconSide="right" onClick={() => setStage('coin')}>
                {t('Round 2: debate')}
              </Button>
            </div>
          )}
        </section>
      )}

      {stage === 'coin' && (
        <section className="gm-stage sp-card gm-center">
          <p className="gm-kicker gm-kicker--coral">{t('Round 2 · The coin decides your side')}</p>
          <div className={`gm-coin ${flipping ? 'is-flipping' : ''} ${side ? `is-${side}` : ''}`} aria-hidden="true">
            {side ? (side === 'for' ? t('FOR') : t('AGAINST')) : '?'}
          </div>
          {side ? (
            <>
              <h2 className="sp-h3">{side === 'for' ? t('You argue FOR!') : t('You argue AGAINST!')}</h2>
              <p className="gm-muted">{t('30 seconds to prepare, 1 minute to convince the examiner.')}</p>
              <Button kind="voice" icon="mic" onClick={() => setStage('speak')}>
                {t('Enter the arena')}
              </Button>
            </>
          ) : (
            <Button onClick={flip} disabled={flipping}>
              {flipping ? t('Flipping…') : t('Flip the coin')}
            </Button>
          )}
        </section>
      )}

      {stage === 'speak' && step && (
        <ExamRunner
          key={round}
          steps={[step]}
          mode="game"
          title={side === 'for' ? t('Argue FOR') : t('Argue AGAINST')}
          intro={<p className="gm-muted">{t('Use linking words: on the one hand, however, moreover, to sum up…')}</p>}
          liveExtra={(text, phase) => <Linkers text={text} live={phase === 'speak'} />}
          renderExtra={(results) => {
            const said = results[0].row.transcript || '';
            const used = phrasesUsed(said, DEBATE_LINKERS);
            const stars = used.length >= 6 ? 3 : used.length >= 4 ? 2 : used.length >= 2 ? 1 : 0;
            const score = correct * 50 + used.length * 100 + Math.min(countWords(said), 150);
            return (
              <GameResult game="debate" score={score} stars={stars} title={t('{n} linking phrases', { n: used.length })} detail={{ topic: topic.id, side, sorted: correct, linkers: used.length }}>
                <Linkers text={said} />
                <p className="gm-muted">
                  {!said
                    ? t('We could not get the words of your answer, so the linking phrases could not be counted.')
                    : used.length >= 4
                      ? t('Persuasive and well organised!')
                      : t('Organise your ideas with: firstly, moreover, however, to sum up.')}
                </p>
                <div className="gm-btns">
                  <Button icon="refresh" onClick={restart}>
                    {t('New debate')}
                  </Button>
                </div>
              </GameResult>
            );
          }}
        />
      )}
    </GameShell>
  );
}
