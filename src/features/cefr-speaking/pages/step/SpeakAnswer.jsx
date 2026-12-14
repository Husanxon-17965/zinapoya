// S06 Answering: the examiner's question, a big timer ring (get ready → speak), the live sound
// wave, and one button: "I'm done, stop". The answer is recorded with the real microphone.
import { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { useT } from '../../../../i18n/index.js';
import { useApp } from '../../../../app/state.jsx';
import { beep, speak, stopSpeaking } from '../../../../shared/lib/speech.js';
import { blockWords, sampleScore, speakSetFor } from '../../data/stepContent.js';
import { changeRun, useRun } from '../../lib/run.js';
import { submitAnswer, useAnswers } from '../../lib/answer.js';
import { aiStepFor, answerMark } from '../../lib/stairAi.js';
import { useRecorder } from '../../lib/recorder.js';
import { ZS_PATHS } from '../../routes.js';
import { TimerRing, Waveform } from '../../ui/voice.jsx';
import ZIcon from '../../ui/Icon.jsx';
import { StepBar } from './common.jsx';
import { wantsFor } from './SpeakIntro.jsx';

/** The question box: plain question, two pictures, a topic card, or a statement with For/Against. */
export function QuestionBox({ item, n, total, mode }) {
  const t = useT();
  return (
    <section className="zs-card zs-question">
      <span className="zs-question__who" aria-hidden="true">
        <ZIcon name="user" size={24} />
      </span>
      <div className="zs-question__body">
        <span className="zs-label">{total > 1 ? t('Examiner · question {n}', { n }) : t('Examiner')}</span>
        <h1 className="zs-question__text">{item.kind === 'card' ? item.title : item.prompt}</h1>
        {item.kind === 'card' && (
          <ul className="zs-question__bullets">
            {item.bullets.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        )}
        {item.kind === 'debate' && (
          <div className="zs-question__sides">
            <div>
              <span className="zs-label">{t('For')}</span>
              <ul>
                {item.for.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
            <div>
              <span className="zs-label">{t('Against')}</span>
              <ul>
                {item.against.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
        {item.image && <img className="zs-question__img" src={item.image} alt={t('The exam pictures for this question')} loading="lazy" />}
      </div>
      <span className="zs-chip zs-question__mode">{mode === 'practice' ? t('Practice mode') : t('Exam mode')}</span>
    </section>
  );
}

export default function SpeakAnswer({ step }) {
  const t = useT();
  const navigate = useNavigate();
  const { n: nParam } = useParams();
  const run = useRun(step.id);
  const set = speakSetFor(step.n, run?.variant);
  const n = Number(nParam);
  const item = set?.items[n - 1];
  const rec = useRecorder();
  const { user: account, addAttempt, patchAttempt } = useApp();
  const ai = useAnswers((run?.answers || []).map((a) => a.key || ''));
  const [phase, setPhase] = useState('prep'); // prep → speak → saving
  const [left, setLeft] = useState(item?.prep || 0);
  const stopping = useRef(false);

  // Read the question aloud and count down the time to get ready.
  useEffect(() => {
    if (!run || !item) return undefined;
    stopping.current = false;
    // Opening a question starts it fresh: an earlier answer to it ("Try again") is dropped.
    const old = run.answers.find((a) => a.n === n);
    if (old) {
      if (old.url) URL.revokeObjectURL(old.url);
      changeRun(step.id, (r) => ({ ...r, answers: r.answers.filter((a) => a.n !== n) }));
    }
    setPhase('prep');
    setLeft(item.prep);
    speak(item.kind === 'card' ? `${item.title}. ${item.bullets.join(' ')}` : item.prompt);
    return () => stopSpeaking();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step.id, n]);

  // One clock for both phases.
  useEffect(() => {
    if (phase === 'saving' || !item) return undefined;
    const started = Date.now();
    const from = left;
    const timer = setInterval(() => {
      const rest = from - (Date.now() - started) / 1000;
      if (rest <= 0) {
        clearInterval(timer);
        setLeft(0);
        if (phase === 'prep') startSpeaking();
        else finish();
      } else setLeft(rest);
    }, 200);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  async function startSpeaking() {
    stopSpeaking();
    beep(880, 160);
    setLeft(item.speak);
    setPhase('speak');
    await rec.start();
  }

  async function finish() {
    if (stopping.current) return;
    stopping.current = true;
    setPhase('saving');
    const out = await rec.stop();
    const ratio = Math.min(1, (out.spokeSeconds || 0) / item.speak);
    // The real AI marks it (lib/answer.js); the sample score is kept for when there is no AI (signed out / AI off).
    const key = `${run.id}:${n}:${Date.now()}`;
    const levels = rec.levels.slice(-48);
    submitAnswer(key, aiStepFor(step.n, run.variant, set.part, item, n), { ...out, levels }, { mode: 'stair', signedIn: !!account, addAttempt, patchAttempt });
    const answer = { n, key, score: sampleScore(n - 1, ratio), duration: out.duration, url: out.url, hasAudio: out.hasAudio, levels, ratio };
    changeRun(step.id, (r) => ({ ...r, answers: [...r.answers.filter((a) => a.n !== n), answer].sort((a, b) => a.n - b.n) }));
    navigate(`${ZS_PATHS.step(step.id)}/feedback?q=${n}`, { replace: true });
  }

  if (!set || !item) return <Navigate to={ZS_PATHS.step(step.id)} replace />;
  // Reloaded in the middle: start the step again from its intro.
  if (!run) return <Navigate to={ZS_PATHS.step(step.id)} replace />;

  const total = set.items.length;
  const states = set.items.map((_, i) => (run.answers.some((a) => a.n === i + 1) ? 'done' : i + 1 === n ? 'now' : 'todo'));
  const practice = run.mode === 'practice';
  const markText = (a) => {
    const m = answerMark(ai[run.answers.indexOf(a)], a.score);
    return m.score != null ? m.score : m.kind === 'pending' ? t('marking…') : '—';
  };

  return (
    <div className="zs-page zs-answer">
      <StepBar step={step} states={total > 1 ? states : []} label={t('Question {n} of {total}', { n, total })} />
      <QuestionBox item={item} n={n} total={total} mode={run.mode} />

      <section className="zs-answer__rec" aria-label={t('Recording')}>
        <div className="zs-answer__phases">
          <span className={`zs-phase ${phase === 'prep' ? 'is-on is-prep' : 'is-done'}`}>
            {t('Get ready · {s} s', { s: item.prep })}
            {phase !== 'prep' && ' ✓'}
          </span>
          <span className={`zs-phase ${phase === 'speak' ? 'is-on is-speak' : ''}`}>
            {phase === 'speak' && <span className="zs-phase__dot" aria-hidden="true" />}
            {t('Speaking · {s} s', { s: item.speak })}
          </span>
        </div>
        <TimerRing phase={phase === 'prep' ? 'prep' : 'speak'} left={left} total={phase === 'prep' ? item.prep : item.speak} />
        <Waveform levels={phase === 'prep' ? [] : rec.levels} bars={44} />
        <p className="zs-answer__hint" aria-live="polite">
          {phase === 'prep'
            ? t('Plan your answer. Recording starts after the beep.')
            : phase === 'saving'
              ? t('Saving your answer…')
              : rec.status === 'no-mic'
                ? t('No microphone: this answer is not recorded. You still get sample feedback.')
                : t('Keep going. Silence costs more than a small mistake.')}
        </p>
        {phase === 'prep' && practice && (
          <button type="button" className="zs-btn zs-btn--secondary" onClick={startSpeaking}>
            {t('I’m ready, start now')}
          </button>
        )}
        {phase === 'speak' && (
          <button type="button" className="zs-btn zs-btn--secondary zs-answer__stop" onClick={finish}>
            <span className="zs-answer__square" aria-hidden="true" />
            {t('I’m done, stop')}
          </button>
        )}
      </section>

      {practice && (
        <section className="zs-card zs-hints" aria-label={t('Hints')}>
          <span className="zs-label">{t('Hints · practice mode')}</span>
          <ol>
            {wantsFor(set.items).map(([main, eg]) => (
              <li key={main}>
                <b>{t(main)}</b> <span className="zs-muted">{t(eg)}</span>
              </li>
            ))}
          </ol>
          <div className="zs-wordchips">
            {blockWords(step.block).map((w) => (
              <span key={w.id} className="zs-wordchip">
                {w.text}
              </span>
            ))}
          </div>
        </section>
      )}

      {total > 1 && (
        <section className="zs-answer__steps" aria-label={t('This step')}>
          {set.items.map((it, i) => {
            const a = run.answers.find((x) => x.n === i + 1);
            const now = i + 1 === n;
            return (
              <div key={i} className={`zs-qcard ${now ? 'is-now' : a ? 'is-done' : ''}`}>
                <span className="zs-qcard__mark" aria-hidden="true">
                  {a ? '✓' : now ? '●' : i + 1}
                </span>
                <span>
                  <b>{t('Q{n}', { n: i + 1 })}</b>{' '}
                  <span className="zs-muted">{a ? `${it.prompt} · ${markText(a)}` : now ? t('Recording now') : t('Opens after this one')}</span>
                </span>
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
}
