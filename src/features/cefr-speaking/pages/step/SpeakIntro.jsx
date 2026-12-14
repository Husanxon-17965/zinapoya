// S05 Step intro for an "Exam questions" step: what the examiner wants, the words to use,
// Exam or Practice mode, a microphone check. One main button: Start.
// A retry (spec 4.4) uses a new question set on the same topic, with hints on: no mode choice then.
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useT } from '../../../../i18n/index.js';
import { checkMicrophone, primeSpeech, unlockAudio } from '../../../../shared/lib/speech.js';
import { EXAMINER_WANTS, blockWords, speakSetFor } from '../../data/stepContent.js';
import { passScore } from '../../lib/levels.js';
import { getRun, startRun } from '../../lib/run.js';
import { forgetAnswers } from '../../lib/answer.js';
import { ZS_PATHS } from '../../routes.js';
import { partLabel } from '../../ui/StepDetailPanel.jsx';
import ZIcon from '../../ui/Icon.jsx';
import { StepCrumb } from './common.jsx';

const PART_TAG = { '1.1': 'zs-part--1', '1.2': 'zs-part--1', 2: 'zs-part--2', 3: 'zs-part--3' };

/** "3 questions · 30 s each" / "1 min to prepare · 2 min to talk". */
export function timingLine(t, items) {
  if (items.length === 1) return t('{p} min to prepare · {s} min to talk', { p: Math.round(items[0].prep / 60), s: Math.round(items[0].speak / 60) });
  const same = items.every((i) => i.speak === items[0].speak);
  return same ? t('{n} questions · {s} s each', { n: items.length, s: items[0].speak }) : t('{n} questions · {a}–{b} s', { n: items.length, a: Math.min(...items.map((i) => i.speak)), b: Math.max(...items.map((i) => i.speak)) });
}

export const wantsFor = (items) => EXAMINER_WANTS[items[0].kind === 'card' ? 'card' : items[0].kind === 'debate' ? 'debate' : 'short'];

const MIC_TEXT = {
  idle: ['Microphone not checked yet', 'Check it now, or it is checked when you start.'],
  checking: ['Checking your microphone…', 'Allow the microphone if the browser asks.'],
  ok: ['Microphone ready', 'We can hear you.'],
  blocked: ['The microphone is blocked', 'Allow it in the browser’s address bar, then check again.'],
  'no-mic': ['No microphone found', 'Connect one, or use your phone.'],
  busy: ['Another app is using the microphone', 'Close it, then check again.'],
  unsupported: ['This browser cannot record', 'Please use Chrome, Edge or Safari.'],
  error: ['The microphone did not start', 'Check again, or try another browser.'],
};

export default function SpeakIntro({ step, stair }) {
  const t = useT();
  const navigate = useNavigate();
  // Not passed yet and tried before = a retry: the next question set, hints on.
  const retry = step.state === 'now' && step.tries > 0;
  const variant = retry ? step.tries : 0;
  const set = speakSetFor(step.n, variant);
  const [mode, setMode] = useState(retry ? 'practice' : 'exam');
  const [mic, setMic] = useState('idle');
  const items = set.items;
  const words = blockWords(step.block);
  const pass = passScore(stair.from);

  async function check() {
    setMic('checking');
    setMic(await checkMicrophone());
  }

  async function start() {
    primeSpeech(); // iPhones only read questions aloud after a tap
    unlockAudio();
    if (mic !== 'ok') check(); // ask for the microphone now, not in the middle of an answer
    // The last run's answers (and their AI marks) are not needed any more.
    const old = getRun(step.id);
    if (old?.id) forgetAnswers(old.id);
    startRun(step.id, retry ? 'practice' : mode, variant);
    navigate(`${ZS_PATHS.step(step.id)}/q/1`);
  }

  const [micTitle, micNote] = MIC_TEXT[mic] || MIC_TEXT.error;
  const intro =
    items.length === 1
      ? items[0].kind === 'card'
        ? t('One topic card with three questions. You get 1 minute to plan, then talk for 2 minutes, just like on exam day.')
        : t('One statement with points for and against. You get 1 minute to plan, then talk for 2 minutes, just like on exam day.')
      : t('Three short questions. You see each question when it starts, just like on exam day.');

  return (
    <div className="zs-page zs-intro">
      <StepCrumb step={step} />
      <div className="zs-intro__layout">
        <section className="zs-intro__main">
          <div className="zs-intro__chips">
            <span className={`zs-part ${PART_TAG[set.part] || ''}`}>{partLabel(t, set.part)}</span>
            <span className="zs-chip">{t('Level {l}', { l: stair.from })}</span>
            <span className="zs-chip">{timingLine(t, items)}</span>
          </div>
          <h1 className="zs-intro__title">
            {t('Step {n}', { n: step.n })} · {t(step.title)}
          </h1>
          <p className="zs-intro__lead">{intro}</p>
          {retry && (
            <p className="zs-retry-note">
              <b>{t('Try {n}', { n: step.tries + 1 })}</b> · {t('New questions on the same topic. Hints are on while you answer. Passing on a retry gives ★.')}
            </p>
          )}

          <div className="zs-card zs-wants">
            <h2 className="zs-wants__h">{t('What the examiner wants')}</h2>
            <ol>
              {wantsFor(items).map(([main, eg], i) => (
                <li key={main}>
                  <span className="zs-wants__n">{i + 1}</span>
                  <span>
                    <b>{t(main)}</b> <span className="zs-muted">{t(eg)}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>

          {words.length > 0 && (
            <div className="zs-intro__words">
              <span className="zs-label">{t('{n} words that fit this step', { n: words.length })}</span>
              <div className="zs-wordchips">
                {words.map((w) => (
                  <span key={w.id} className="zs-wordchip">
                    {w.text}
                  </span>
                ))}
              </div>
            </div>
          )}
        </section>

        <aside className="zs-card zs-intro__side">
          <h2 className="zs-intro__side-h">{retry ? t('Retry with hints') : t('How do you want to answer?')}</h2>
          {retry ? (
            <p className="zs-soft zs-intro__retry-side">{t('You see the examiner’s 3 moves and this block’s words while you answer. Retries are unlimited.')}</p>
          ) : (
            <div className="zs-modes" role="radiogroup" aria-label={t('Mode')}>
              {[
                ['exam', 'Exam mode', 'Real timer, no hints. Full score and feedback after.'],
                ['practice', 'Practice mode', 'Hints while you answer, and you can try a question again.'],
              ].map(([id, name, text]) => (
                <button key={id} type="button" role="radio" aria-checked={mode === id} className="zs-mode" onClick={() => setMode(id)}>
                  <span className="zs-mode__dot" aria-hidden="true" />
                  <span>
                    <b>{t(name)}</b>
                    <span className="zs-muted">{t(text)}</span>
                  </span>
                </button>
              ))}
            </div>
          )}

          <div className={`zs-mic is-${mic}`} aria-live="polite">
            <span className="zs-mic__icon">
              <ZIcon name={mic === 'ok' ? 'check' : 'mic'} size={16} stroke={2.2} />
            </span>
            <span className="zs-mic__text">
              <b>{t(micTitle)}</b>
              <span className="zs-muted">{t(micNote)}</span>
            </span>
            {mic !== 'checking' && mic !== 'ok' && (
              <button type="button" className="zs-btn zs-btn--secondary zs-mic__btn" onClick={check}>
                {t('Check')}
              </button>
            )}
          </div>

          <button type="button" className="zs-btn zs-btn--primary zs-btn--block zs-intro__go" onClick={start}>
            <ZIcon name="play" size={16} />
            {items.length === 1 ? t('Start · 1 minute to prepare') : t('Start · question 1 of {n}', { n: items.length })}
          </button>
          <p className="zs-intro__note">
            {t('Pass with an average of {n}+ (your level). Quiet room, phone 20–30 cm away.', { n: pass })}
            {mode === 'practice' && !retry && ` ${t('Practice mode gives ★★ at most.')}`}
          </p>
        </aside>
      </div>
    </div>
  );
}
