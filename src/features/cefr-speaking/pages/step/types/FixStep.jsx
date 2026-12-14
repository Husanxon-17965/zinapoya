// Step type `fix` (spec 4.2): the student's own past mistakes come back (AI-marked answers), then common
// ones of the block's kind. 5 sentences, say (or type) each one correctly; 2 tries; pass = 4 of 5.
// Uses Fix the sentence's check (games/lib/checks.js fixedRight) and its word-by-word repair view.
import { useEffect, useMemo, useState } from 'react';
import { useApp } from '../../../../../app/state.jsx';
import { useT } from '../../../../../i18n/index.js';
import { primeSpeech, speak, stopSpeaking, unlockAudio } from '../../../../../shared/lib/speech.js';
import { sfx } from '../../../../../shared/lib/sound.js';
import { collectMistakes } from '../../../../progress/lib/mistakes.js';
import { fixedRight } from '../../../../games/lib/checks.js';
import { fixDiff } from '../../../lib/classics.js';
import { FIX_STEP, fixStepItems } from '../../../lib/stepTypes.js';
import { useSpokenAnswer } from '../../../lib/useSpokenAnswer.js';
import SpokenAnswer from '../../../ui/SpokenAnswer.jsx';
import ZIcon from '../../../ui/Icon.jsx';
import { StepBar } from '../common.jsx';
import { Dots, StepIntro, useFinish } from './shared.jsx';
import '../../../ui/classic.css';
import '../../../ui/spoken.css';

export default function FixStep({ step }) {
  const t = useT();
  const finish = useFinish(step);
  const { attempts = [] } = useApp();
  const a = useSpokenAnswer();
  const own = useMemo(() => collectMistakes(attempts || []), [attempts]);
  const items = useMemo(() => fixStepItems(own, step.block), [own, step.block]);
  const [started, setStarted] = useState(false);
  const [i, setI] = useState(0);
  const [state, setState] = useState(''); // '' | wrong | right | out
  const [tries, setTries] = useState(0);
  const [heard, setHeard] = useState('');
  const [oks, setOks] = useState([]);
  const x = items[i];
  const done = state === 'right' || state === 'out';
  const mine = items.filter((m) => m.own).length;

  useEffect(() => () => stopSpeaking(), []);
  useEffect(() => {
    if (started && x) a.listenAfter(speak(x.wrong));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, i]);

  function check() {
    const said = a.stop().trim();
    if (!said) return a.listen();
    setHeard(said);
    if (fixedRight([said], x.wrong, x.right)) {
      setState('right');
      setOks((l) => [...l, true]);
      sfx('correct');
    } else if (tries >= 1) {
      setState('out');
      setOks((l) => [...l, false]);
      sfx('wrong');
    } else {
      setState('wrong');
      sfx('wrong');
      a.listen();
    }
    return setTries((n) => n + 1);
  }

  function next() {
    stopSpeaking();
    a.stop();
    setState('');
    setTries(0);
    setHeard('');
    if (i + 1 < items.length) return setI(i + 1);
    const got = oks.filter(Boolean).length;
    return finish([{ req: step.requirements[0], got, ok: got >= FIX_STEP.need, total: items.length }], { own: mine });
  }

  if (!started) {
    return (
      <StepIntro
        step={step}
        title={t('Fix my mistakes')}
        lines={[
          mine
            ? t('{n} of these 5 sentences are your own mistakes from earlier answers.', { n: mine })
            : t('You have no marked mistakes yet, so these are the ones B1 students make most.'),
          t('Each sentence has one mistake. Say it correctly. 2 tries each.'),
        ]}
        action={
          <>
            <button
              type="button"
              className="zs-btn zs-btn--primary zs-btn--block"
              onClick={() => {
                primeSpeech();
                unlockAudio();
                setStarted(true);
              }}
            >
              {t('Start fixing')}
            </button>
            <label className="zs-cl__typeswitch">
              <input type="checkbox" checked={a.typing} onChange={(e) => a.setTyping(e.target.checked)} disabled={!a.canListen} /> {t('Type my answers instead of speaking')}
            </label>
          </>
        }
      />
    );
  }

  const diff = done ? fixDiff(x.wrong, x.right) : null;
  return (
    <div className="zs-page zs-ty">
      <StepBar step={step} states={[]} exitTo="/cefr/speaking/stair" />
      <Dots n={items.length} now={i} ok={oks} label={t('Sentence {a} of {b}', { a: i + 1, b: items.length })} />
      <section className={`zs-card zs-fx__bench is-${state || 'open'}`}>
        <div className="zs-fx__head">
          <span className="zs-label">{x.own ? `⭐ ${t('From your answers')}` : t('Find the mistake')}</span>
          <button type="button" className="zs-sh__ctl" onClick={() => a.listenAfter(speak(x.wrong))}>
            <ZIcon name="speaker" size={16} /> {t('Hear it again')}
          </button>
        </div>
        {!done ? (
          <p className="zs-fx__sentence is-broken">{x.wrong}</p>
        ) : (
          <div className="zs-fx__repair" aria-live="polite">
            <p className="zs-fx__sentence is-old">
              {diff.wrong.map((w, n) => (
                <span key={n} className={w.mark ? 'is-out' : ''}>
                  {w.w}{' '}
                </span>
              ))}
            </p>
            <span className="zs-fx__arrow" aria-hidden="true">
              ↓
            </span>
            <p className="zs-fx__sentence is-new">
              {diff.right.map((w, n) => (
                <span key={n} className={w.mark ? 'is-in' : ''}>
                  {w.w}{' '}
                </span>
              ))}
            </p>
          </div>
        )}
        {done && x.why && <p className="zs-fx__why">💡 {x.why}</p>}
        {state === 'wrong' && (
          <p className="zs-fx__verdict is-wrong">
            {t('Not yet. We heard:')} “{heard.replace(/[.!?]+$/, '')}”. {t('One more try!')}
          </p>
        )}
        {state === 'right' && <p className="zs-fx__verdict is-right">✓ {t('Fixed!')}</p>}
        {state === 'out' && <p className="zs-fx__verdict is-wrong">{t('Here is the correct sentence. Say it once out loud.')}</p>}
        {!done ? (
          <SpokenAnswer answer={a} onSubmit={check} label={t('Check')} placeholder={t('Type the correct sentence…')} />
        ) : (
          <button type="button" className="zs-btn zs-btn--primary zs-btn--block" onClick={next}>
            {i + 1 < items.length ? t('Next sentence') : t('See my result')} →
          </button>
        )}
      </section>
    </div>
  );
}
