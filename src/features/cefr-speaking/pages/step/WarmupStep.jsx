// The warm-up the coach adds before a step that was hard 3 times in a row (spec 4.4):
// an easier version of the same type. Pass it and the step opens again.
//   speak → one easy Part 1.1 question, 10 s to get ready, 30 s to talk, pass mark 30 (A2)
//   words → the 6 cards once more, say each one (no quiz)
import { useEffect, useRef, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useT } from '../../../../i18n/index.js';
import { useApp } from '../../../../app/state.jsx';
import { submitAnswer, useAnswer } from '../../lib/answer.js';
import { answerMark } from '../../lib/stairAi.js';
import { beep, speak, stopSpeaking } from '../../../../shared/lib/speech.js';
import { WARMUP_PASS, WORD_SETS, sampleScore, warmupQuestion } from '../../data/stepContent.js';
import { finishWarmup } from '../../lib/run.js';
import { useRecorder } from '../../lib/recorder.js';
import { ZS_PATHS } from '../../routes.js';
import { ScoreRing, TimerRing, Waveform } from '../../ui/voice.jsx';
import WordCard from '../../ui/WordCard.jsx';
import ZIcon from '../../ui/Icon.jsx';
import { QuestionBox } from './SpeakAnswer.jsx';

function Head({ step }) {
  const t = useT();
  return (
    <div className="zs-warm__head">
      <Link to={`${ZS_PATHS.step(step.id)}/help`} className="zs-help__back">
        <ZIcon name="chevron-left" size={14} stroke={2.4} />
        {t('Step {n}', { n: step.n })} · {t(step.title)}
      </Link>
      <span className="zs-help__kicker">{t('Warm-up')}</span>
      <h1 className="zs-title">{t('A short warm-up before step {n}', { n: step.n })}</h1>
    </div>
  );
}

function Done({ step }) {
  const t = useT();
  return (
    <section className="zs-card zs-warm__done" aria-live="polite">
      <span className="zs-help__mark is-ok" aria-hidden="true">
        ✓
      </span>
      <h2>{t('Warm-up done. Step {n} is open again.', { n: step.n })}</h2>
      <p className="zs-soft">{t('You get new questions on the same topic, with hints on.')}</p>
      <Link to={ZS_PATHS.step(step.id)} className="zs-btn zs-btn--primary">
        {t('Try step {n} now', { n: step.n })} →
      </Link>
    </section>
  );
}

function SpeakWarmup({ step }) {
  const t = useT();
  const item = warmupQuestion(step.block);
  const rec = useRecorder();
  const [phase, setPhase] = useState('ready'); // ready → prep → speak → saving → result
  const [left, setLeft] = useState(item.prep);
  const [sample, setSample] = useState(null);
  const [key, setKey] = useState(null);
  const ai = useAnswer(key);
  const { user: account, addAttempt, patchAttempt } = useApp();
  const stopping = useRef(false);
  const passedOnce = useRef(false);
  // The real AI mark when there is one (lib/stairAi.js); the sample score without AI or if the AI failed.
  const mark = sample == null ? null : answerMark(ai, sample);
  const marking = phase === 'result' && mark?.kind === 'pending';
  const score = mark == null ? null : mark.score ?? sample;
  const passed = phase === 'result' && !marking && score >= WARMUP_PASS;

  useEffect(() => {
    if (passed && !passedOnce.current) {
      passedOnce.current = true;
      finishWarmup(step);
    }
  }, [passed, step]);

  useEffect(() => () => stopSpeaking(), []);
  useEffect(() => {
    if (phase !== 'prep' && phase !== 'speak') return undefined;
    const started = Date.now();
    const from = phase === 'prep' ? item.prep : item.speak;
    setLeft(from);
    const timer = setInterval(() => {
      const rest = from - (Date.now() - started) / 1000;
      if (rest > 0) return setLeft(rest);
      clearInterval(timer);
      setLeft(0);
      if (phase === 'prep') talk();
      else stop();
    }, 200);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  function begin() {
    stopping.current = false;
    setSample(null);
    setKey(null);
    speak(item.prompt);
    setPhase('prep');
  }
  async function talk() {
    stopSpeaking();
    beep(880, 160);
    setPhase('speak');
    await rec.start();
  }
  async function stop() {
    if (stopping.current) return;
    stopping.current = true;
    setPhase('saving');
    const out = await rec.stop();
    const k = `warmup-${step.n}-${Date.now()}`;
    submitAnswer(k, { part: '1.1', questionId: `warmup-${step.block}`, questionText: item.prompt, speak: item.speak }, { ...out, levels: rec.levels.slice(-48) }, { mode: 'stair', signedIn: !!account, addAttempt, patchAttempt });
    setSample(sampleScore(0, Math.min(1, (out.spokeSeconds || 0) / item.speak)));
    setKey(k);
    setPhase('result');
  }

  if (passed) return <Done step={step} />;

  return (
    <>
      <p className="zs-soft">{t('One easy question with more time to get ready. Pass mark: {n}. Just keep talking until the timer ends.', { n: WARMUP_PASS })}</p>
      <QuestionBox item={item} n={1} total={1} mode="practice" />
      {marking ? (
        <p className="zs-pres__wait zs-warm__marking" role="status">
          <span className="zs-spinner zs-spinner--s" aria-hidden="true" /> {t('The AI is marking your answer…')}
        </p>
      ) : phase === 'ready' || phase === 'result' ? (
        <div className="zs-warm__start">
          {phase === 'result' && (
            <div className="zs-warm__again" aria-live="polite">
              <ScoreRing score={score} size="s" />
              <p className="zs-soft">
                {mark?.kind === 'ai' || mark?.kind === 'silent'
                  ? t('Nearly: the pass mark is {n}. Try once more with full sentences, and talk until the timer ends.', { n: WARMUP_PASS })
                  : t('Nearly. That answer was short. Try once more and talk until the timer ends.')}
              </p>
            </div>
          )}
          <button type="button" className="zs-btn zs-btn--primary" onClick={begin}>
            <ZIcon name="play" size={16} />
            {phase === 'result' ? t('Try the warm-up again') : t('Start · {n} s to get ready', { n: item.prep })}
          </button>
        </div>
      ) : (
        <section className="zs-answer__rec" aria-label={t('Recording')}>
          <TimerRing phase={phase === 'prep' ? 'prep' : 'speak'} left={left} total={phase === 'prep' ? item.prep : item.speak} />
          <Waveform levels={phase === 'prep' ? [] : rec.levels} bars={44} />
          <p className="zs-answer__hint" aria-live="polite">
            {phase === 'prep' ? t('Plan your answer. Recording starts after the beep.') : phase === 'saving' ? t('Saving your answer…') : t('Keep going. Silence costs more than a small mistake.')}
          </p>
          {phase === 'speak' && (
            <button type="button" className="zs-btn zs-btn--secondary zs-answer__stop" onClick={stop}>
              <span className="zs-answer__square" aria-hidden="true" />
              {t('I’m done, stop')}
            </button>
          )}
        </section>
      )}
    </>
  );
}

function WordsWarmup({ step }) {
  const t = useT();
  const words = WORD_SETS[step.n] || [];
  const [i, setI] = useState(0);
  const [said, setSaid] = useState(() => new Set());
  const [done, setDone] = useState(false);
  if (done) return <Done step={step} />;
  const w = words[i];
  const last = i === words.length - 1;
  function next() {
    if (!last) return setI(i + 1);
    finishWarmup(step);
    setDone(true);
  }
  return (
    <>
      <p className="zs-soft">{t('The 6 words once more, without a quiz. Say each one to finish the warm-up. Word {n} of {total}.', { n: i + 1, total: words.length })}</p>
      <WordCard key={w.id} word={w} onSaid={() => setSaid((s) => new Set(s).add(w.id))} />
      <div className="zs-words-step__btns">
        <button type="button" className="zs-btn zs-btn--primary" onClick={next} disabled={!said.has(w.id)}>
          {last ? t('Finish the warm-up') : t('Next word')}
        </button>
      </div>
      {!said.has(w.id) && <p className="zs-muted zs-words-step__note">{t('Say the word in a sentence to go on.')}</p>}
    </>
  );
}

export default function WarmupStep({ step }) {
  // Only open while the coach asks for it (spec 4.4). Remember the moment it was passed, so the
  // "done" message stays on screen after the step itself opens again.
  const [wasOpen] = useState(step.warmup);
  if (!wasOpen) return <Navigate to={ZS_PATHS.step(step.id)} replace />;
  return (
    <div className="zs-page zs-warm">
      <Head step={step} />
      {step.type === 'words' ? <WordsWarmup step={step} /> : <SpeakWarmup step={step} />}
    </div>
  );
}
