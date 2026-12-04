import { useEffect, useRef, useState } from 'react';
import ExamRunner from '../../speaking/components/ExamRunner.jsx';
import QuestionView from '../../speaking/components/QuestionView.jsx';
import GameResult from '../components/GameResult.jsx';
import GameShell from '../components/GameShell.jsx';
import { PART2 } from '../../speaking/data/part2.js';
import { pick, stepsP2 } from '../../../shared/lib/steps.js';
import { countWords, pastTenseWords } from '../../speaking/lib/metrics.js';
import { useT } from '../../../i18n/index.js';
import { sfx } from '../../../shared/lib/sound.js';
import { Button } from '../../speaking/ui/controls.jsx';

// Labels are translated; the example notes stay in English (students write their notes in English).
const PLAN = [
  ['when', 'When?', 'e.g. two years ago, in summer'],
  ['where', 'Where?', 'e.g. at my school in Tashkent'],
  ['who', 'Who was there?', 'e.g. my best friend and my teacher'],
  ['what', 'What happened?', 'e.g. I had to give a speech…'],
  ['feel', 'How did you feel?', 'e.g. nervous at first, then proud'],
  ['lesson', 'What did you learn?', 'e.g. practice makes things easier'],
];

function PlanCard({ plan }) {
  const t = useT();
  return (
    <div className="plan-card">
      {PLAN.filter(([k]) => plan[k]?.trim()).map(([k, label]) => (
        <div key={k}>
          <small>{t(label)}</small> {plan[k]}
        </div>
      ))}
    </div>
  );
}

function LiveVerbs({ text, live }) {
  const t = useT();
  const n = pastTenseWords(text).length;
  const prev = useRef(0);
  useEffect(() => {
    if (live && n > prev.current) sfx('pop');
    prev.current = n;
  }, [n, live]);
  return (
    <p className="live-counter">
      {t('Past-tense verbs:')} <strong>{n}</strong>
    </p>
  );
}

export default function StoryBuilder() {
  const t = useT();
  const [card, setCard] = useState(() => pick(PART2));
  const [plan, setPlan] = useState({});
  const [stage, setStage] = useState('plan'); // plan | speak
  const [round, setRound] = useState(0);

  const filled = PLAN.filter(([k]) => plan[k]?.trim()).length;
  const step = { ...stepsP2(card)[0], prep: 15, tts: card.questions.join(' ') };

  function restart() {
    setCard(pick(PART2));
    setPlan({});
    setStage('plan');
    setRound(round + 1);
  }

  return (
    <GameShell id="story" how={t('Great Part 2 answers are stories. Plan yours with short notes (just key words!), then tell it in 2 minutes.')}>
      {stage === 'plan' ? (
        <div className="runner__grid">
          <div className="card">
            <QuestionView step={step} />
            <Button kind="secondary" icon="refresh" onClick={() => setCard(pick(PART2))}>
              {t('Different card')}
            </Button>
          </div>
          <div className="card">
            <h3>{t('Plan your story')} ({filled}/6)</h3>
            <div className="planner">
              {PLAN.map(([k, label, ph]) => (
                <label key={k}>
                  <span>{t(label)}</span>
                  <input value={plan[k] || ''} maxLength={80} placeholder={ph} onChange={(e) => setPlan({ ...plan, [k]: e.target.value })} />
                </label>
              ))}
            </div>
            <Button kind="voice" icon="mic" disabled={filled < 4} onClick={() => setStage('speak')}>
              {filled < 4 ? t('Fill at least 4 boxes') : t('Tell my story')}
            </Button>
          </div>
        </div>
      ) : (
        <ExamRunner
          key={round}
          steps={[step]}
          mode="game"
          title={t('Ready to tell your story?')}
          hideNotes
          intro={<PlanCard plan={plan} />}
          liveExtra={(text, phase) => (
            <>
              <PlanCard plan={plan} />
              <LiveVerbs text={text} live={phase === 'speak'} />
            </>
          )}
          renderExtra={(results) => {
            const said = results[0].row.transcript || '';
            const verbs = pastTenseWords(said);
            const stars = verbs.length >= 10 ? 3 : verbs.length >= 6 ? 2 : verbs.length >= 3 ? 1 : 0;
            return (
              <GameResult game="story" score={verbs.length * 50 + Math.min(countWords(said), 250)} stars={stars} title={t('{n} past-tense verbs', { n: verbs.length })} detail={{ card: card.id, verbs: verbs.length }}>
                <div className="gm-chips">
                  {verbs.map((v) => (
                    <span key={v} className="gm-chip is-on">
                      {v}
                    </span>
                  ))}
                </div>
                <p className="gm-muted">
                  {!said
                    ? t('We could not get the words of your answer, so the verbs could not be counted.')
                    : verbs.length >= 8
                      ? t('Great storytelling, with lots of past tenses!')
                      : t('Try to use more past verbs: was, went, felt, decided, realised…')}
                </p>
                <div className="gm-btns">
                  <Button icon="refresh" onClick={restart}>
                    {t('New story')}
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
