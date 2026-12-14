// One practice question (S10 Part 1.2, S11 Part 2, S12 Part 3, and Part 1.1), then the real AI result.
//   /practice/:part/:id       — the question (Part 1.2 = its 3 picture questions)
//   /practice/1.1/random      — three random Part 1.1 questions
// Flow: Start → get ready (the question is read aloud; Pause and "Start speaking now" in practice) →
// speak (timer ring, sound wave, "I'm done") → next question → results. Every answer is saved to the
// account and marked by the AI in the background (lib/answer.js).
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useT } from '../../../../i18n/index.js';
import { useApp } from '../../../../app/state.jsx';
import { beep, primeSpeech, speak, stopSpeaking, unlockAudio } from '../../../../shared/lib/speech.js';
import { pick, shuffle, stepsForQuestion, stepsP11 } from '../../../../shared/lib/steps.js';
import { PART1_1 } from '../../../speaking/data/part1_1.js';
import { ALL_QUESTIONS } from '../../../speaking/data/topics.js';
import { EXAMINER_WANTS } from '../../data/stepContent.js';
import { forgetAnswers, submitAnswer } from '../../lib/answer.js';
import { useRecorder } from '../../lib/recorder.js';
import { useStair } from '../../lib/store.js';
import { ZS_PATHS } from '../../routes.js';
import { TimerRing, Waveform } from '../../ui/voice.jsx';
import ZIcon from '../../ui/Icon.jsx';
import { QuestionBox } from '../step/SpeakAnswer.jsx';
import AnswerResult from './AnswerResult.jsx';
import '../../ui/cards.css';
import '../step/step.css';
import './practice.css';

const COMPARE = [
  ['Both pictures show…, but…', 'Both pictures show a family on holiday, but in very different places.'],
  ['In picture A…, whereas in picture B…', 'In A they are relaxing, whereas in B they are hiking.'],
  ['If I had to choose, I’d go for… because…', 'I’d go for B because I love fresh air.'],
];
const STORY_LINKS = ['First of all,', 'After that,', 'The best part was', 'In the end,', 'That is why'];
const DEBATE_LINKS = ['On the one hand,', 'On the other hand,', 'What is more,', 'For instance,', 'Having said that,', 'All things considered,'];
const NOTE_FIELDS = ['Where and when', 'Who with', 'Best moment', 'Why I remember it'];

/** The question as QuestionBox draws it. */
const boxItem = (s) => (s.part === '1.2' ? { kind: 'question', prompt: s.prompt, image: s.image } : { kind: 'question', prompt: s.prompt });

function Hints({ step }) {
  const t = useT();
  if (step.part === '1.2') {
    return (
      <aside className="zs-card zs-prun__hints" aria-label={t('Hints')}>
        <div className="zs-prun__hinthead">
          <span className="zs-label">{t('Hints')}</span>
          <span className="zs-muted">{t('Practice mode only')}</span>
        </div>
        <p className="zs-soft">{t('Say what is the same, what is different, then which you prefer and why.')}</p>
        {COMPARE.map(([p, e]) => (
          <div key={p} className="zs-prun__hint">
            <b>{t(p)}</b>
            <span className="zs-muted">{e}</span>
          </div>
        ))}
        <Link to={ZS_PATHS.shelf('linking')} className="zs-prun__more">
          {t('All comparing phrases in Words')} →
        </Link>
      </aside>
    );
  }
  return (
    <aside className="zs-card zs-prun__hints" aria-label={t('Hints')}>
      <div className="zs-prun__hinthead">
        <span className="zs-label">{t('What the examiner wants')}</span>
      </div>
      <ol className="zs-prun__wants">
        {EXAMINER_WANTS.short.map(([main, eg]) => (
          <li key={main}>
            <b>{t(main)}</b> <span className="zs-muted">{t(eg)}</span>
          </li>
        ))}
      </ol>
    </aside>
  );
}

function TopicCard({ step }) {
  const t = useT();
  return (
    <section className="zs-prun__card">
      <span className="zs-prun__cardlabel">{t('Topic card')}</span>
      <h1 className="zs-prun__cardtitle">{step.label}</h1>
      <p className="zs-prun__say">{t('Talk about your experience and answer all three questions:')}</p>
      <ul>
        {step.list.map((q) => (
          <li key={q}>{q}</li>
        ))}
      </ul>
    </section>
  );
}

function Notes({ notes, setNotes }) {
  const t = useT();
  return (
    <div className="zs-card zs-prun__notes">
      <h2>{t('Your notes')}</h2>
      <div className="zs-prun__notegrid">
        {NOTE_FIELDS.map((f, i) => (
          <label key={f}>
            {t(f)}
            <input value={notes[i] || ''} onChange={(e) => setNotes((n) => Object.assign([...n], { [i]: e.target.value }))} autoComplete="off" />
          </label>
        ))}
      </div>
      <p className="zs-soft zs-prun__shape">
        <b>{t('Story shape:')}</b> {t('When and where → what happened first → then → the best moment → why you remember it.')}
      </p>
      <div className="zs-wordchips">
        {STORY_LINKS.map((l) => (
          <span key={l} className="zs-wordchip">
            {l}
          </span>
        ))}
      </div>
    </div>
  );
}

function Debate({ step, side, setSide }) {
  const t = useT();
  return (
    <>
      <section className="zs-card zs-prun__statement">
        <span className="zs-label">{t('Discuss the statement')}</span>
        <h1>“{step.prompt}”</h1>
      </section>
      <div className="zs-prun__sides">
        {[
          ['for', 'For', step.table.for],
          ['against', 'Against', step.table.against],
        ].map(([k, label, args]) => (
          <section key={k} className={`zs-card zs-prun__side is-${k} ${side === k ? 'is-on' : ''}`}>
            <div className="zs-prun__sidehead">
              <h2>{t(label)}</h2>
              <button type="button" className="zs-prun__pick" aria-pressed={side === k} onClick={() => setSide(side === k ? null : k)}>
                {side === k ? t('My side ✓') : t('Choose this side')}
              </button>
            </div>
            <ol>
              {args.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </>
  );
}

/**
 * Runs answers like the exam. mode 'practice' (hints, pause, start early, results at the end) or
 * 'mock' (S13: no pause, no hints, no early start; onFinish() when the last answer is saved).
 * Each question's layout follows its own part, so one run can hold all four parts.
 */
// attemptMode: how the answers are saved (default = mode); a stair checkpoint saves 'stair' so it is not a mock test.
// testName: the name in the top bar (default "Mock test").
export function Run({ steps, mode = 'practice', runId: givenId, onFinish, onAgain, onAnother, attemptMode, testName }) {
  const mock = mode === 'mock';
  const t = useT();
  const { user: account, addAttempt, patchAttempt } = useApp();
  const { user } = useStair();
  const rec = useRecorder();
  const runId = useRef(givenId || `prac-${Date.now()}`).current;
  const [i, setI] = useState(0);
  const [phase, setPhase] = useState('ready'); // ready → prep → speak → saving → (next) … → review
  const [left, setLeft] = useState(steps[0].prep);
  const [paused, setPaused] = useState(false);
  const [notes, setNotes] = useState([]);
  const [side, setSide] = useState(null);
  const stopping = useRef(false);
  const step = steps[i];
  const part = step.part;

  // A mock test's answers stay for its report (the mock page lets go of them).
  useEffect(() => () => {
    stopSpeaking();
    if (!mock) forgetAnswers(runId);
  }, [runId, mock]);

  // One clock for "get ready" and "speak". Pausing (practice) freezes the get-ready time.
  useEffect(() => {
    if ((phase !== 'prep' && phase !== 'speak') || paused) return undefined;
    const started = Date.now();
    const from = left;
    const timer = setInterval(() => {
      const rest = from - (Date.now() - started) / 1000;
      if (rest > 0) return setLeft(rest);
      clearInterval(timer);
      setLeft(0);
      if (phase === 'prep') talk();
      else finish();
      return undefined;
    }, 200);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, paused, i]);

  function prepare(n) {
    stopping.current = false;
    setI(n);
    setPaused(false);
    setLeft(steps[n].prep);
    setPhase('prep');
    speak(steps[n].tts);
  }
  function begin() {
    primeSpeech(); // iPhones only read aloud after a tap
    unlockAudio();
    prepare(0);
  }
  async function talk() {
    stopSpeaking();
    beep(880, 160);
    setPaused(false);
    setLeft(steps[i].speak);
    setPhase('speak');
    await rec.start();
  }
  async function finish() {
    if (stopping.current) return;
    stopping.current = true;
    setPhase('saving');
    const out = await rec.stop();
    submitAnswer(`${runId}-${i}`, steps[i], { ...out, levels: rec.levels.slice(-48) }, { mode: attemptMode || mode, signedIn: !!account, addAttempt, patchAttempt });
    if (i + 1 < steps.length) prepare(i + 1);
    else if (mock) onFinish?.();
    else setPhase('review');
  }

  const title = part === '2' ? step.label : part === '3' ? t('Discuss the statement') : part === '1.2' ? step.setTitle : t('Short questions');

  if (phase === 'review') {
    return (
      <div className="zs-page zs-prun">
        <div className="zs-prun__bar">
          <Link to={ZS_PATHS.practice} className="zs-btn zs-btn--secondary">
            {t('Back to Practice')}
          </Link>
          <span className="zs-prun__where">
            {t('Part {n}', { n: part })} · {title}
          </span>
        </div>
        <h1 className="zs-title zs-prun__resulttitle">{t('Your answers')}</h1>
        {steps.map((s, n) => (
          <AnswerResult key={n} answerKey={`${runId}-${n}`} step={s} n={n + 1} total={steps.length} level={user.level} goal={user.goal} />
        ))}
        <div className="zs-prun__again">
          <button type="button" className="zs-btn zs-btn--primary" onClick={onAnother}>
            {t('Another question')} →
          </button>
          <button type="button" className="zs-btn zs-btn--secondary" onClick={onAgain}>
            {t('Try this one again')}
          </button>
        </div>
      </div>
    );
  }

  const ring =
    phase === 'ready' ? null : (
      <TimerRing phase={phase === 'speak' || phase === 'saving' ? 'speak' : 'prep'} left={left} total={phase === 'prep' ? step.prep : step.speak} />
    );

  return (
    <div className="zs-page zs-prun">
      <div className="zs-prun__bar">
        {mock ? (
          <button
            type="button"
            className="zs-btn zs-btn--secondary"
            onClick={() => {
              if (phase === 'ready' || window.confirm(t('End the test now? The answers you finished are saved.'))) {
                stopSpeaking();
                onFinish?.(true);
              }
            }}
          >
            {t('End test')}
          </button>
        ) : (
          <Link to={ZS_PATHS.practice} className="zs-btn zs-btn--secondary">
            {t('Exit')}
          </Link>
        )}
        <span className={`zs-part ${part === '2' ? 'zs-part--2' : part === '3' ? 'zs-part--3' : 'zs-part--1'}`}>{t('Part {n}', { n: part })}</span>
        <span className="zs-prun__where">
          {title} · {mock ? testName || t('Mock test') : t('Practice mode')}
        </span>
        {steps.length > 1 && <span className="zs-prun__count">{t('Question {n} of {total}', { n: i + 1, total: steps.length })}</span>}
        {part === '2' && (
          <span className="zs-prun__phases" aria-hidden="true">
            <span className={phase === 'prep' || phase === 'ready' ? 'is-on' : 'is-done'}>{t('1 · Plan 1 min')}</span>
            <span className={phase === 'speak' ? 'is-on' : ''}>{t('2 · Talk 2 min')}</span>
            <span>{t('3 · Feedback')}</span>
          </span>
        )}
      </div>

      {(part === '1.1' || part === '1.2') && (
        <div className="zs-prun__layout">
          <div className="zs-prun__main">
            <QuestionBox item={boxItem(step)} n={i + 1} total={steps.length} mode={mock ? 'exam' : 'practice'} />
          </div>
          {!mock && <Hints step={step} />}
        </div>
      )}
      {part === '2' && (
        <div className="zs-prun__layout">
          <TopicCard step={step} />
          <Notes notes={notes} setNotes={setNotes} />
        </div>
      )}
      {part === '3' && <Debate step={step} side={side} setSide={setSide} />}

      <section className="zs-card zs-prun__control" aria-label={t('Recording')}>
        {ring}
        <div className="zs-prun__controltext" aria-live="polite">
          {phase === 'ready' && (
            <>
              <b>{t('Ready when you are')}</b>
              <span className="zs-muted">
                {mock
                  ? t('8 questions in a row, all 4 parts. The examiner reads each one; the timers run on their own. You cannot pause.')
                  : t('The examiner reads the question, then you get {p} s to get ready and {s} to talk.', { p: step.prep, s: step.speak >= 60 ? t('{n} min', { n: step.speak / 60 }) : `${step.speak} s` })}
              </span>
            </>
          )}
          {phase === 'prep' && (
            <>
              <b>{part === '2' ? t('Plan your story') : part === '3' ? t('Plan both sides, then choose yours') : t('Get ready')}</b>
              <span className="zs-muted">{paused ? t('Paused. Take your time.') : mock ? t('Recording starts after the beep, just like on exam day.') : t('Talking starts by itself when the timer ends.')}</span>
            </>
          )}
          {phase === 'speak' && (
            <>
              <Waveform levels={rec.levels} bars={36} />
              <span className="zs-muted">{rec.status === 'no-mic' ? t('No microphone: this answer cannot be marked.') : t('Keep going. Silence costs more than a small mistake.')}</span>
            </>
          )}
          {phase === 'saving' && <b>{t('Saving your answer…')}</b>}
        </div>
        <div className="zs-prun__btns">
          {phase === 'ready' && (
            <button type="button" className="zs-btn zs-btn--primary" onClick={begin}>
              <ZIcon name="play" size={16} />
              {t('Start')}
            </button>
          )}
          {phase === 'prep' && !mock && (
            <>
              <button type="button" className="zs-btn zs-btn--secondary" onClick={() => setPaused((p) => !p)}>
                {paused ? t('Resume') : t('Pause')}
              </button>
              <button type="button" className="zs-btn zs-btn--primary" onClick={talk}>
                {t('Start speaking now')}
              </button>
            </>
          )}
          {phase === 'speak' && (
            <button type="button" className="zs-btn zs-btn--secondary zs-answer__stop" onClick={finish}>
              <span className="zs-answer__square" aria-hidden="true" />
              {t('I’m done, stop')}
            </button>
          )}
        </div>
      </section>

      {part === '3' && (
        <div className="zs-prun__links">
          <span className="zs-label">{t('Linking words that score')}</span>
          <div className="zs-wordchips">
            {DEBATE_LINKS.map((l) => (
              <span key={l} className="zs-wordchip">
                {l}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function PracticeRun() {
  const { part, id } = useParams();
  const navigate = useNavigate();
  const [round, setRound] = useState(0);
  const steps = useMemo(
    () => (id === 'random' ? stepsP11(shuffle(PART1_1).slice(0, 3)) : stepsForQuestion(part, id)),
    // a new round = new random questions
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [part, id, round],
  );
  if (!steps?.length) return <Navigate to={ZS_PATHS.practice} replace />;

  function another() {
    const pool = ALL_QUESTIONS.filter((q) => q.part === part && q.id !== id);
    if (id === 'random' || !pool.length) return setRound((r) => r + 1);
    return navigate(`${ZS_PATHS.practice}/${part}/${pick(pool).id}`);
  }
  return <Run key={`${part}-${id}-${round}`} steps={steps} onAgain={() => setRound((r) => r + 1)} onAnother={another} />;
}
