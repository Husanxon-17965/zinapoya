import { useEffect, useRef, useState } from 'react';
import ExamRunner from '../../speaking/components/ExamRunner.jsx';
import GameResult from '../components/GameResult.jsx';
import GameShell from '../components/GameShell.jsx';
import { Button } from '../../speaking/ui/controls.jsx';
import { Wheel } from './IdeaWheel.jsx';
import { sfx } from '../../../shared/lib/sound.js';
import { PART1_1, TOPICS } from '../../speaking/data/part1_1.js';
import { shuffle, stepsP11 } from '../../../shared/lib/steps.js';
import { useT } from '../../../i18n/index.js';
import { countWords } from '../../speaking/lib/metrics.js';

const SLOTS = 8;
const SEG = 360 / SLOTS;

function areCheck(text) {
  const t = text.toLowerCase();
  return {
    answer: countWords(text) >= 8,
    reason: /\b(because|since|the reason|that's why|so that|as i|as it)\b/.test(t),
    example: /\b(for example|for instance|such as|i remember|last (week|weekend|year|month|summer|time)|yesterday|once)\b/.test(t),
  };
}

function AreBoard({ text, live = false }) {
  const t = useT();
  const c = areCheck(text);
  const count = [c.answer, c.reason, c.example].filter(Boolean).length;
  const prev = useRef(0);
  useEffect(() => {
    if (live && count > prev.current) sfx(count === 3 ? 'combo' : 'pop');
    prev.current = count;
  }, [count, live]);
  return (
    <div className="are">
      {[
        ['answer', 'A', 'Answer'],
        ['reason', 'R', 'Reason'],
        ['example', 'E', 'Example'],
      ].map(([k, letter, label]) => (
        <div key={k} className={`are__item ${c[k] ? 'are__item--on' : ''}`}>
          <strong>{letter}</strong>
          <small>{t(label)}</small>
        </div>
      ))}
    </div>
  );
}

export default function Roulette() {
  const t = useT();
  const [wheel, setWheel] = useState(() => shuffle(PART1_1).slice(0, SLOTS));
  const [angle, setAngle] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [chosen, setChosen] = useState(null);
  const [round, setRound] = useState(0);

  function spin() {
    if (spinning) return;
    const idx = Math.floor(Math.random() * wheel.length);
    const target = 360 - (idx * SEG + SEG / 2);
    const base = angle - (angle % 360);
    setAngle(base + 360 * 5 + target);
    setSpinning(true);
    setChosen(null);
    sfx('whoosh');
    // Ticks that slow down with the wheel.
    for (let t = 0, gap = 45; t < 3000; t += gap, gap *= 1.11) setTimeout(() => sfx('tick'), t);
    setTimeout(() => {
      sfx('coin');
      setSpinning(false);
      setChosen(wheel[idx]);
      setRound((r) => r + 1);
    }, 3200);
  }

  function newWheel() {
    setWheel(shuffle(PART1_1).slice(0, SLOTS));
    setChosen(null);
  }

  return (
    <GameShell
      id="roulette"
      how={t('Spin for a real Part 1.1 question. Then answer in 30 seconds with A-R-E: Answer the question, give a Reason, give an Example. Get all three!')}
    >
      {!chosen && (
        <section className="gm-stage sp-card gm-wheelplay">
          <Wheel wheel={{ angle, spinning, spin }} labels={wheel.map((q) => TOPICS[q.topic].emoji)} size={300} emoji />
          <div className="gm-wheelplay__body">
            <p className="gm-kicker gm-kicker--coral">{t('Question roulette')}</p>
            <h2 className="sp-h3">{t('8 real exam questions are on the wheel.')}</h2>
            <p className="gm-muted">{t('Answer + Reason + Example = a strong Part 1.1 answer.')}</p>
            <div className="gm-btns">
              <Button kind="voice" icon="refresh" onClick={spin} disabled={spinning}>
                {spinning ? t('Spinning…') : t('Spin!')}
              </Button>
              <Button kind="secondary" onClick={newWheel} disabled={spinning}>
                {t('New questions')}
              </Button>
            </div>
          </div>
        </section>
      )}

      {chosen && (
        <ExamRunner
          key={round}
          steps={stepsP11([chosen])}
          mode="game"
          title={t('Your question is…')}
          intro={<p className="roulette__chosen">“{chosen.text}”</p>}
          liveExtra={(text, phase) => (phase === 'speak' ? <AreBoard text={text} live /> : <p className="muted">{t('Remember: Answer · Reason · Example')}</p>)}
          renderExtra={(results) => {
            const said = results[0].row.transcript || '';
            const c = areCheck(said);
            const stars = [c.answer, c.reason, c.example].filter(Boolean).length;
            return (
              <GameResult game="roulette" score={stars * 100 + Math.min(countWords(said), 80) * 2} stars={stars} title={stars === 3 ? t('Perfect A-R-E answer!') : t('Nice spin!')} detail={{ question: chosen.id, are: stars }}>
                <AreBoard text={said} />
                <p className="gm-muted">
                  {!said
                    ? t('We could not get the words of your answer, so A-R-E could not be checked.')
                    : stars === 3
                      ? t('You answered, gave a reason and an example. That’s exactly what examiners want.')
                      : !c.reason
                        ? t('Add a reason with “because…” next time.')
                        : t('Add an example: “For example, last weekend I…”')}
                </p>
                <div className="gm-btns">
                  <Button
                    icon="refresh"
                    onClick={() => {
                      setChosen(null);
                      spin();
                    }}
                  >
                    {t('Spin again')}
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
