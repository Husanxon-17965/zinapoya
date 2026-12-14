// Step type `listen` (spec 4.2): hear 5 natural sentences (the block's word examples) and say each one the
// same way. 2 takes each, the better counts; pass = 4 of 5 at 75%+ match. Browsers that cannot listen:
// type what you hear instead (the same match). Uses the Shadowing studio's check (games/lib/pronounce.js).
import { useEffect, useMemo, useRef, useState } from 'react';
import { useT } from '../../../../../i18n/index.js';
import { listenOnce, primeSpeech, recognitionSupported, speak, stopSpeaking, unlockAudio } from '../../../../../shared/lib/speech.js';
import { sfx } from '../../../../../shared/lib/sound.js';
import { checkSaid, words } from '../../../../games/lib/pronounce.js';
import { LISTEN, listenSentences } from '../../../lib/stepTypes.js';
import ZIcon from '../../../ui/Icon.jsx';
import { StepBar } from '../common.jsx';
import { Dots, StepIntro, useFinish } from './shared.jsx';

export default function ListenStep({ step }) {
  const t = useT();
  const finish = useFinish(step);
  const sentences = useMemo(() => listenSentences(step.block), [step.block]);
  const canListen = recognitionSupported();
  const [started, setStarted] = useState(false);
  const [i, setI] = useState(0);
  const [best, setBest] = useState(null); // { marks, score }
  const [takes, setTakes] = useState(0);
  const [state, setState] = useState(''); // '' | playing | listening
  const [typed, setTyped] = useState('');
  const [error, setError] = useState('');
  const [scores, setScores] = useState([]);
  const listenRef = useRef(null);
  const x = sentences[i];

  useEffect(
    () => () => {
      stopSpeaking();
      listenRef.current?.stop();
    },
    [],
  );
  useEffect(() => {
    if (started && x) play();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, i]);

  async function play(rate = 0.9) {
    setState('playing');
    await speak(x, { rate });
    setState((s) => (s === 'playing' ? '' : s));
  }

  function mark(guesses) {
    const res = checkSaid(x, guesses);
    setBest((b) => (!b || res.score > b.score ? res : b));
    setTakes((n) => n + 1);
    sfx(res.score >= LISTEN.match ? 'correct' : 'wrong');
  }

  async function take() {
    if (state === 'listening') return listenRef.current?.stop();
    stopSpeaking();
    setError('');
    setState('listening');
    const l = listenOnce({ timeoutMs: 12000 });
    listenRef.current = l;
    try {
      const guesses = await l.result;
      setState('');
      if (!guesses.length) return setError(t('We didn’t hear anything. Press the button and speak.'));
      return mark(guesses);
    } catch (e) {
      setState('');
      return setError(t(e.message));
    }
  }

  function next() {
    const all = [...scores, best?.score || 0];
    setScores(all);
    setBest(null);
    setTakes(0);
    setTyped('');
    setError('');
    if (i + 1 < sentences.length) return setI(i + 1);
    const good = all.filter((s) => s >= LISTEN.match).length;
    return finish([{ req: step.requirements[0], got: good, ok: good >= LISTEN.need, total: sentences.length, matches: all.map((s) => Math.round(s * 100)) }]);
  }

  if (!started) {
    return (
      <StepIntro
        step={step}
        title={t('Listen and repeat')}
        lines={[
          t('You hear {n} natural sentences with this block’s new words.', { n: sentences.length }),
          canListen ? t('Say each one straight away, with the same words and rhythm. 2 tries each.') : t('Your browser cannot listen, so you type what you hear instead.'),
        ]}
        action={
          <button
            type="button"
            className="zs-btn zs-btn--primary zs-btn--block"
            onClick={() => {
              primeSpeech();
              unlockAudio();
              setStarted(true);
            }}
          >
            <ZIcon name="headphones" size={16} />
            {t('Start listening')}
          </button>
        }
      />
    );
  }

  const target = words(x);
  const raw = x.split(/[\s-]+/).filter((w) => words(w).length);
  const shown = raw.length === target.length ? raw : target;
  const pct = best ? Math.round(best.score * 100) : null;
  const canTake = takes < LISTEN.takes && (best?.score ?? 0) < 1;
  return (
    <div className="zs-page zs-ty">
      <StepBar step={step} states={[]} exitTo={`/cefr/speaking/stair`} />
      <Dots n={sentences.length} now={i} ok={scores.map((s) => s >= LISTEN.match)} label={t('Sentence {a} of {b}', { a: i + 1, b: sentences.length })} />
      <section className="zs-card zs-ty__card">
        <p className="zs-ty__sentence" aria-live="polite">
          {best
            ? shown.map((w, n) => (
                <span key={n} className={best.marks[n] ? 'is-ok' : 'is-miss'}>
                  {w}{' '}
                </span>
              ))
            : canListen
              ? x
              : t('Listen, then type what you hear.')}
        </p>
        <div className="zs-ty__row">
          <button type="button" className="zs-ty__ctl" disabled={state !== ''} onClick={() => play()}>
            <ZIcon name="speaker" size={16} /> {t('Listen')}
          </button>
          <button type="button" className="zs-ty__ctl" disabled={state !== ''} onClick={() => play(0.65)}>
            🐢 {t('Slow')}
          </button>
          {pct !== null && <b className={`zs-ty__pct ${best.score >= LISTEN.match ? 'is-ok' : 'is-miss'}`}>{t('{n}% match', { n: pct })}</b>}
        </div>
        {best && best.score < LISTEN.match && <p className="zs-soft">{t('Red words did not come through clearly. You need {n}%.', { n: LISTEN.match * 100 })}</p>}
        {error && <p className="zs-spoken__err">{error}</p>}
        {canTake && canListen && (
          <button type="button" className={`zs-btn ${best ? 'zs-btn--secondary' : 'zs-btn--primary zs-btn--block'}`} disabled={state === 'playing'} onClick={take}>
            <ZIcon name="mic" size={16} />
            {state === 'listening' ? t('Listening… speak now') : best ? t('Try again') : t('Your turn')}
          </button>
        )}
        {canTake && !canListen && (
          <form
            className="zs-spoken__type"
            onSubmit={(e) => {
              e.preventDefault();
              if (typed.trim()) mark([typed]);
            }}
          >
            <input aria-label={t('What you heard')} placeholder={t('Type the sentence…')} value={typed} onChange={(e) => setTyped(e.target.value)} />
            <button type="submit" className="zs-btn zs-btn--primary">
              {t('Check')}
            </button>
          </form>
        )}
        {best && (
          <button type="button" className="zs-btn zs-btn--primary zs-btn--block" disabled={state === 'listening'} onClick={next}>
            {i + 1 < sentences.length ? t('Next sentence') : t('See my result')} →
          </button>
        )}
      </section>
    </div>
  );
}
