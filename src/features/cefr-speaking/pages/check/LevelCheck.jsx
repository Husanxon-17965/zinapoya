// S02 Level check: 5 short steps, one question per view, with a progress bar, Back and Next (spec 3.1):
//   1 target level · 2 exam date · 3 minutes a day · 4 how speaking feels · 5 two short spoken answers (30 s each)
// With an account and the AI on, the 2 answers are recorded and marked by the real AI (lib/answer.js).
// Otherwise the browser writes down the words (or the student types) and we make a quick estimate.
// The result is saved into the stair state (lib/levelCheck.js applyCheck), then S03 shows it (CheckResult.jsx).
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../../../app/state.jsx';
import { useT } from '../../../../i18n/index.js';
import { aiEnabled } from '../../../../shared/lib/api.js';
import { primeSpeech, recordingSupported, speak, stopSpeaking, unlockAudio } from '../../../../shared/lib/speech.js';
import { sfx } from '../../../../shared/lib/sound.js';
import { shuffle } from '../../../../shared/lib/steps.js';
import { PART1_1 } from '../../../speaking/data/part1_1.js';
import { forgetAnswers, submitAnswer, useAnswers } from '../../lib/answer.js';
import { CHECK, FEELINGS, MINUTES, TARGETS, applyCheck, estimate, goalFor, monthsFromNow } from '../../lib/levelCheck.js';
import { LEVEL_COLOURS } from '../../lib/levels.js';
import { useRecorder } from '../../lib/recorder.js';
import { update, useStore } from '../../lib/store.js';
import { useSpokenAnswer } from '../../lib/useSpokenAnswer.js';
import { ZS_PATHS } from '../../routes.js';
import SpokenAnswer from '../../ui/SpokenAnswer.jsx';
import ZIcon from '../../ui/Icon.jsx';
import '../../ui/spoken.css';
import './check.css';

const TARGET_SUB = { B1: 'Independent · 38–50', B2: 'Upper-intermediate · 51–64', C1: 'Advanced · 65–75' };
const MINUTE_SUB = { 5: 'About 4 steps a week', 10: 'About 7 steps a week', 20: 'About 14 steps a week' };
const DATE_CHIPS = [
  [1, 'In 1 month'],
  [2, 'In 2 months'],
  [3, 'In 3 months'],
];
const WAIT_MS = 75000; // the AI usually needs 10–30 s; after this the quick estimate is used

/** Step 5: one 30-second answer. AI mode records; quick mode listens (or takes typing). Calls onDone(text). */
function AnswerOne({ n, question, aiMode, runId, onDone }) {
  const t = useT();
  const { addAttempt, patchAttempt } = useApp();
  const rec = useRecorder();
  const a = useSpokenAnswer();
  const [phase, setPhase] = useState('ready'); // ready | reading | talking
  const [left, setLeft] = useState(CHECK.seconds);
  const startedAt = useRef(0);
  const done = useRef(false);

  useEffect(() => () => stopSpeaking(), []);

  async function begin() {
    primeSpeech();
    unlockAudio();
    done.current = false;
    if (aiMode) {
      setPhase('reading');
      await speak(question.text);
      sfx('start');
      await rec.start();
      startedAt.current = Date.now();
      setPhase('talking');
    } else {
      setPhase('talking');
      a.listenAfter(speak(question.text));
    }
  }

  // The 30-second clock (it starts after the question is read).
  useEffect(() => {
    if (phase !== 'talking') return undefined;
    const timer = setInterval(() => {
      const el = aiMode ? (Date.now() - startedAt.current) / 1000 : a.elapsed();
      const rest = CHECK.seconds - el;
      if (rest <= 0) {
        clearInterval(timer);
        setLeft(0);
        finish();
      } else setLeft(rest);
    }, 200);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  async function finish() {
    if (done.current) return;
    done.current = true;
    stopSpeaking();
    if (aiMode) {
      const out = await rec.stop();
      const step = { part: '1.1', questionId: question.id, questionText: question.text, speak: CHECK.seconds };
      submitAnswer(`${runId}:${n}`, step, out, { mode: 'check', signedIn: true, addAttempt, patchAttempt });
      onDone('');
    } else onDone(a.stop());
  }

  const pct = ((CHECK.seconds - left) / CHECK.seconds) * 100;
  return (
    <div className="zs-ck__answer">
      <span className="zs-label">{t('Answer {a} of {b}', { a: n + 1, b: 2 })}</span>
      <h2 className="zs-ck__q">{question.text}</h2>
      {phase === 'ready' && (
        <>
          <p className="zs-soft">{t('Answer like in the exam: 2–3 full sentences, with a reason or an example. You have 30 seconds.')}</p>
          <button type="button" className="zs-btn zs-btn--primary zs-btn--block" onClick={begin}>
            <ZIcon name="mic" size={16} />
            {t('Start answer {n}', { n: n + 1 })}
          </button>
          {!aiMode && (
            <label className="zs-ck__type">
              <input type="checkbox" checked={a.typing} onChange={(e) => a.setTyping(e.target.checked)} disabled={!a.canListen} /> {t('Type my answers instead of speaking')}
            </label>
          )}
        </>
      )}
      {phase === 'reading' && <p className="zs-soft">{t('Listen to the question… then answer.')}</p>}
      {phase === 'talking' && (
        <>
          <div className="zs-ck__clock" role="timer" aria-label={t('{n} seconds left', { n: Math.ceil(left) })}>
            <span style={{ width: `${pct}%` }} />
            <b>{Math.ceil(left)}s</b>
          </div>
          {aiMode ? (
            <>
              <div className="zs-ck__wave" aria-hidden="true">
                {rec.levels.slice(-40).map((v, k) => (
                  <i key={k} style={{ height: `${Math.max(8, Math.round(v * 100))}%` }} />
                ))}
              </div>
              {rec.status === 'no-mic' && <p className="zs-spoken__err">{t('We cannot hear your microphone. Allow it for this site, or the answer will be empty.')}</p>}
              <button type="button" className="zs-btn zs-btn--primary zs-btn--block" onClick={finish}>
                {t('I’ve finished')}
              </button>
            </>
          ) : (
            <SpokenAnswer answer={a} onSubmit={finish} label={t('I’ve finished')} placeholder={t('I usually… because…')} />
          )}
        </>
      )}
    </div>
  );
}

export default function LevelCheck() {
  const t = useT();
  const navigate = useNavigate();
  const { user: account } = useApp();
  const s = useStore();
  const aiMode = !!account && aiEnabled && recordingSupported();
  const questions = useMemo(() => shuffle(PART1_1).slice(0, 2), []);
  const runId = useRef(`check-${Date.now()}`);
  const [step, setStep] = useState(0); // 0..4, then 5 = working out
  const [target, setTarget] = useState(s.user.checkedAt && TARGETS.includes(s.user.goal) ? s.user.goal : null);
  const [exam, setExam] = useState(null); // { date } — date '' = not sure
  const [minutes, setMinutes] = useState(null);
  const [feeling, setFeeling] = useState(null);
  const [answered, setAnswered] = useState(0);
  const [texts, setTexts] = useState([]);
  const keys = [0, 1].map((n) => `${runId.current}:${n}`);
  const ai = useAnswers(aiMode ? keys : []);
  const [waitedOut, setWaitedOut] = useState(false);
  const saved = useRef(false);

  useEffect(() => () => forgetAnswers(runId.current), []);

  const ok = [!!target, !!exam, !!minutes, !!feeling, answered >= 2][step];

  // Step 6: wait for the AI (AI mode), then save and show the result.
  const settled = !aiMode || ai.every((x) => x && ['done', 'error', 'silent', 'no-ai', 'signed-out'].includes(x.status));
  useEffect(() => {
    if (step !== 5 || !aiMode || settled) return undefined;
    const timer = setTimeout(() => setWaitedOut(true), WAIT_MS);
    return () => clearTimeout(timer);
  }, [step, aiMode, settled]);

  useEffect(() => {
    if (step !== 5 || saved.current || !(settled || waitedOut)) return;
    const aiTexts = ai.map((x) => x?.transcript || '');
    const est = estimate({ aiScores: aiMode ? ai.map((x) => (x?.status === 'done' ? x.score : null)) : [], texts: aiMode ? aiTexts : texts });
    if (est.score === 0 && !(aiMode ? aiTexts : texts).some((x) => x.trim())) return; // nothing heard: shown below
    saved.current = true;
    const level = est.level;
    update((st) =>
      applyCheck(st, { level, score: est.score, goal: goalFor(level, target), examDate: exam?.date || '', minutesPerDay: minutes, feeling, by: est.by }),
    );
    sfx('win');
    navigate(ZS_PATHS.checkResult, { replace: true });
  }, [step, settled, waitedOut, ai, aiMode, texts, target, exam, minutes, feeling, navigate]);

  const nothingHeard =
    step === 5 && (settled || waitedOut) && !saved.current && !(aiMode ? ai.map((x) => x?.transcript || '') : texts).some((x) => x.trim());

  function again() {
    forgetAnswers(runId.current);
    runId.current = `check-${Date.now()}`;
    setTexts([]);
    setAnswered(0);
    setWaitedOut(false);
    setStep(4);
  }

  const choice = (on, onClick, children, extra = '') => (
    <button type="button" className={`zs-ck__choice ${on ? 'is-on' : ''} ${extra}`} aria-pressed={on} onClick={onClick}>
      {children}
    </button>
  );

  return (
    <div className="zs-page zs-ck">
      <div className="zs-ck__top">
        <Link to={ZS_PATHS.home} className="zs-btn zs-btn--secondary">
          {t('Leave')}
        </Link>
        <span className="zs-ck__count">{step < 5 ? t('Step {a} of {b}', { a: step + 1, b: CHECK.steps }) : t('Your level')}</span>
      </div>
      <div className="zs-ck__bar" role="progressbar" aria-label={t('Level check')} aria-valuemin={0} aria-valuemax={CHECK.steps} aria-valuenow={Math.min(step, CHECK.steps)}>
        <span style={{ width: `${(Math.min(step + (ok ? 1 : 0), CHECK.steps) / CHECK.steps) * 100}%` }} />
      </div>

      <section className="zs-card zs-ck__card" key={step}>
        {step === 0 && (
          <>
            <h1 className="zs-ck__h">{t('Which level do you want?')}</h1>
            <p className="zs-soft">{t('Your target in the Multilevel exam. You can change it later.')}</p>
            <div className="zs-ck__grid">
              {TARGETS.map((id) =>
                choice(
                  target === id,
                  () => setTarget(id),
                  <>
                    <b className="zs-ck__lv" style={{ '--lv': LEVEL_COLOURS[id] }}>
                      {id}
                    </b>
                    <span>{t(TARGET_SUB[id])}</span>
                  </>,
                ),
              )}
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <h1 className="zs-ck__h">{t('When is your exam?')}</h1>
            <p className="zs-soft">{t('We plan your steps so you finish the stair before it.')}</p>
            <div className="zs-ck__grid">
              {DATE_CHIPS.map(([m, label]) => {
                const date = monthsFromNow(m);
                return choice(exam?.date === date, () => setExam({ date }), <b>{t(label)}</b>);
              })}
              {choice(exam?.date === '', () => setExam({ date: '' }), <b>{t('I don’t know yet')}</b>)}
            </div>
            <label className="zs-ck__date">
              <span>{t('Or pick the exact date')}</span>
              <input type="date" min={new Date().toISOString().slice(0, 10)} value={exam?.date || ''} onChange={(e) => setExam({ date: e.target.value })} />
            </label>
          </>
        )}

        {step === 2 && (
          <>
            <h1 className="zs-ck__h">{t('How many minutes a day?')}</h1>
            <p className="zs-soft">{t('A little every day works better than a lot once a week.')}</p>
            <div className="zs-ck__grid">
              {MINUTES.map((m) =>
                choice(
                  minutes === m,
                  () => setMinutes(m),
                  <>
                    <b className="zs-ck__big">{t('{n} min', { n: m })}</b>
                    <span>{t(MINUTE_SUB[m])}</span>
                  </>,
                ),
              )}
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <h1 className="zs-ck__h">{t('How do you feel speaking English?')}</h1>
            <p className="zs-soft">{t('Be honest: the coach changes how it talks to you.')}</p>
            <div className="zs-ck__grid zs-ck__grid--4">
              {FEELINGS.map((f) =>
                choice(
                  feeling === f.id,
                  () => setFeeling(f.id),
                  <>
                    <span className="zs-ck__face" aria-hidden="true">
                      {f.face}
                    </span>
                    <b>{t(f.label)}</b>
                  </>,
                  'is-face',
                ),
              )}
            </div>
          </>
        )}

        {step === 4 && (
          <>
            <h1 className="zs-ck__h">{t('Two short answers')}</h1>
            <p className="zs-soft">
              {aiMode
                ? t('The AI listens to how you speak and gives your level. 30 seconds each.')
                : t('We make a quick estimate from your words. Log in for a full AI estimate.')}
            </p>
            {answered < 2 ? (
              <AnswerOne
                key={`${runId.current}-${answered}`}
                n={answered}
                question={questions[answered]}
                aiMode={aiMode}
                runId={runId.current}
                onDone={(text) => {
                  setTexts((l) => [...l, text]);
                  setAnswered((x) => x + 1);
                  sfx('correct');
                }}
              />
            ) : (
              <p className="zs-ck__done">✓ {t('Both answers are in.')}</p>
            )}
          </>
        )}

        {step === 5 &&
          (nothingHeard ? (
            <div className="zs-ck__working">
              <h1 className="zs-ck__h">{t('We didn’t get any words')}</h1>
              <p className="zs-soft">{t('Check your microphone, or type your answers, and try the two answers again.')}</p>
              <button type="button" className="zs-btn zs-btn--primary" onClick={again}>
                {t('Try the answers again')}
              </button>
            </div>
          ) : (
            <div className="zs-ck__working" aria-live="polite">
              <div className="zs-ck__spinner" aria-hidden="true" />
              <h1 className="zs-ck__h">{t('Working out your level…')}</h1>
              {aiMode && (
                <ul className="zs-ck__status">
                  {ai.map((x, n) => (
                    <li key={n}>
                      {t('Answer {n}', { n: n + 1 })}: {x?.status === 'done' ? `✓ ${t('marked')}` : x?.status === 'listening' ? t('writing down your words…') : x?.status === 'scoring' ? t('marking…') : x?.status ? t('saved') : t('saving…')}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}

        {step < 5 && (
          <div className="zs-ck__nav">
            {step > 0 && !(step === 4 && answered > 0) && (
              <button type="button" className="zs-btn zs-btn--secondary" onClick={() => setStep((x) => x - 1)}>
                {t('Back')}
              </button>
            )}
            <button type="button" className="zs-btn zs-btn--primary" disabled={!ok} onClick={() => setStep((x) => x + 1)}>
              {step === 4 ? t('See my level') : t('Next')}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
