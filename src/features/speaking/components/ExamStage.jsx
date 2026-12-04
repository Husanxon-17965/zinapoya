// Exam screens 04–07 (Part 1.1 recording · Part 1.2 pictures · Part 2 story planner · Part 3 argument).
// ExamRunner keeps the timers, the microphone and the saving; this file only draws the screens.
// answerMode 'exam' = strict (no hints, no pause, no retry) · 'practice' = hints, pause and "Start again".
// No live captions (the text arrives after the answer), so nothing here claims to follow your words.
import { useEffect, useState } from 'react';
import { useT } from '../../../i18n/index.js';
import ExamBar from '../ui/ExamBar.jsx';
import SpIcon from '../ui/Icon.jsx';
import { Button, IconButton } from '../ui/controls.jsx';
import { PrepBar, Waveform } from '../ui/voice.jsx';
import { TimerRing } from '../ui/score.jsx';
import MicHelp from './MicHelp.jsx';
import './examStage.css';

const PART_INDEX = { '1.1': 0, '1.2': 1, 2: 2, 3: 3 };
const PART_NAMES = { '1.1': 'Part 1.1', '1.2': 'Part 1.2', 2: 'Part 2', 3: 'Part 3' };
const clock = (s) => {
  const v = Math.max(0, Math.round(s));
  return `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`;
};
// About 2–2.6 words a second is a good speaking speed.
const aim = (sec) => [sec * 2, Math.round((sec * 2.6) / 10) * 10];

// English phrases stay in English: they are what the student practises saying.
const STARTERS = ['“To be honest, I…”', '“It depends, but usually…”', '“The main reason is that…”', '“For example, last week I…”'];
const TOOLKIT = ['Both pictures show…', 'whereas', 'In contrast,', 'I’d rather… because…', 'The main difference is…'];
const STORY_LINKS = 'At first… · Then… · Suddenly… · In the end… · Looking back…';
const TENSES = [
  ['we ', 'went', ' · past simple'],
  ['it ', 'was raining', ' · background'],
  ['we ', 'had never seen', ' · before that'],
];
const C1 = ['“Admittedly, … However, …”', '“There is no doubt that …”', '“All things considered, I believe …”'];
const PLAN_STEPS = [
  ['Set the scene', 'When? Where? Who?'],
  ['What happened', 'The main event'],
  ['The turn', 'A surprise or problem'],
  ['Why it matters', 'Your feeling now'],
];
// Part 3 structure with a suggested share of the 2 minutes (no live captions, so we follow the clock).
const STRUCTURE = [
  ['Introduce the topic', 0.12],
  ['Argument for', 0.3],
  ['Argument against', 0.3],
  ['Your opinion + reason', 0.18],
  ['Short conclusion', 0.1],
];

/**
 * @param steps, index   the session and the current answer
 * @param phase          listen | prep | speak | saving
 * @param answerMode     'exam' | 'practice'
 * @param mic            { level, silent } while recording; micProblem: '' or a MicHelp status
 * @param on             { skipListen, replay, start, finish, retry, end, pause(bool) }
 */
export default function ExamStage({ steps, index, phase, answerMode, prepLeft, speakLeft, paused, mic, micProblem, on }) {
  const t = useT();
  const step = steps[index];
  const practice = answerMode === 'practice';
  const speaking = phase === 'speak' || phase === 'saving';
  const [levels, setLevels] = useState([]);
  const [ending, setEnding] = useState(false);
  // Notes belong to one picture set / card / statement, so they stay for Q4–Q6 of Part 1.2.
  const [notes, setNotes] = useState('');
  const [plan, setPlan] = useState(['', '', '', '']);
  const [stance, setStance] = useState('');
  const [usedPoints, setUsedPoints] = useState([]);
  const group = step.part === '1.2' ? step.image : index;
  useEffect(() => {
    setNotes('');
    setPlan(['', '', '', '']);
    setStance('');
    setUsedPoints([]);
  }, [group]);

  // The test starts at the top of the page (the ready screen may have been scrolled).
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Real loudness history for the wave, newest last.
  useEffect(() => {
    if (phase === 'speak') setLevels((h) => [...h.slice(-55), mic.level]);
    else if (phase === 'prep' || phase === 'listen') setLevels([]);
  }, [mic, phase]);

  // Where we are inside the current part (for the bar at the top).
  const samePart = steps.map((s, i) => [s, i]).filter(([s]) => s.part === step.part);
  const pos = samePart.findIndex(([, i]) => i === index);
  const inAnswer = speaking ? 1 - speakLeft / step.speak : 0;
  const progress = (pos + inAnswer) / samePart.length;
  const used = [...new Set(steps.map((s) => PART_INDEX[s.part]))];
  const long = step.part === '2' || step.part === '3';
  const partName = t(PART_NAMES[step.part]);
  const last = index === steps.length - 1;

  let label;
  if (phase === 'listen') label = t('Listen to the question');
  else if (phase === 'prep') label = long ? t('{part} · 1 minute to plan', { part: partName }) : t('Get ready · Thinking time');
  else if (long) label = t('{part} · Recording', { part: partName });
  else label = practice ? t('Practice mode · Recording') : t('Exam mode · Recording');

  const ctx = { t, step, steps, index, phase, practice, speaking, prepLeft, speakLeft, paused, mic, micProblem, levels, on, last, pos, samePart };

  return (
    <div className={`xs xs--${speaking ? 'rec' : 'prep'}`}>
      <ExamBar
        mode={speaking ? 'recording' : 'prep'}
        label={label}
        part={PART_INDEX[step.part]}
        progress={progress}
        used={used}
        timer={long && speaking ? `${clock(step.speak - speakLeft)} / ${clock(step.speak)}` : undefined}
        onEnd={() => setEnding(true)}
      />

      {ending && (
        <div className="xs-end sp-card" role="alertdialog" aria-labelledby="xs-end-title">
          <p id="xs-end-title" className="sp-h4">
            {t('End the test now?')}
          </p>
          <p className="sp-body-s">{t('Answers you have finished are saved. The answer you are giving now is not.')}</p>
          <div className="xs-end__btns">
            <Button kind="secondary" onClick={() => setEnding(false)} autoFocus>
              {t('Keep going')}
            </Button>
            <Button kind="voice" onClick={on.end}>
              {t('End test')}
            </Button>
          </div>
        </div>
      )}

      <div className="xs__body">
        {step.part === '1.1' && <Part11 {...ctx} />}
        {step.part === '1.2' && <Part12 {...ctx} notes={notes} setNotes={setNotes} />}
        {step.part === '2' && <Part2 {...ctx} plan={plan} setPlan={setPlan} />}
        {step.part === '3' && (
          <Part3
            {...ctx}
            stance={stance}
            setStance={setStance}
            usedPoints={usedPoints}
            toggleUsed={(k) => setUsedPoints((u) => (u.includes(k) ? u.filter((x) => x !== k) : [...u, k]))}
          />
        )}
      </div>
    </div>
  );
}

/* ---------------- shared bits ---------------- */

function Replay({ t, phase, on }) {
  return (
    <IconButton
      icon="speaker"
      label={t('Hear the question again')}
      round
      size={48}
      className="xs-replay"
      disabled={phase !== 'prep'}
      onClick={on.replay}
    />
  );
}

/** What you can press: start early / pause (practice) · finish / start again (practice). */
function Actions({ t, phase, practice, paused, on, last, finishLabel }) {
  if (phase === 'listen')
    return (
      <div className="xs-actions">
        <p className="xs-listen">
          <SpIcon name="speaker" size={18} /> {t('Listen to the question…')}
        </p>
        <Button kind="secondary" onClick={on.skipListen}>
          {t('Skip')}
        </Button>
      </div>
    );
  if (phase === 'prep')
    return (
      <div className="xs-actions">
        <Button kind="voice" icon="mic" onClick={on.start}>
          {t('Start speaking now')}
        </Button>
        {practice && (
          <Button kind="secondary" icon={paused ? 'play' : 'pause'} onClick={() => on.pause(!paused)}>
            {paused ? t('Continue') : t('Pause')}
          </Button>
        )}
      </div>
    );
  if (phase === 'saving')
    return (
      <div className="xs-actions">
        <p className="xs-listen">{t('Saving your answer…')}</p>
      </div>
    );
  return (
    <div className="xs-actions">
      <Button kind={last ? 'primary' : 'voice'} icon={last ? undefined : 'stop'} onClick={on.finish} className={last ? 'xs-finish' : ''}>
        {finishLabel || (last ? t('Finish & see my results') : t('Finish answer'))}
      </Button>
      {practice && (
        <Button kind="secondary" icon="refresh" onClick={on.retry}>
          {t('Start again')}
        </Button>
      )}
    </div>
  );
}

/** Mic warnings while recording (blocked mic, or nothing heard for a while). */
function MicState({ t, phase, mic, micProblem }) {
  if (phase !== 'speak') return null;
  if (micProblem) return <MicHelp status={micProblem} />;
  if (mic.silent > 6)
    return (
      <p className="xs-quiet" role="status">
        <SpIcon name="alert" size={18} /> {t('We can’t hear you. Speak louder, or check that your microphone is not muted or covered.')}
      </p>
    );
  return null;
}

function Wave({ phase, levels, mic, bars = 56 }) {
  const live = phase === 'speak';
  return <Waveform variant={live ? 'live' : 'played'} levels={live && levels.length > 8 ? levels : undefined} level={live ? mic.level : undefined} bars={bars} />;
}

function AimCard({ t, step }) {
  const [lo, hi] = aim(step.speak);
  return (
    <div className="xs-aim">
      <SpIcon name="target" size={22} />
      <p className="sp-body-s">
        {t('Aim for {lo}–{hi} words in {time}.', { lo, hi, time: step.speak >= 60 ? t('{n} min', { n: step.speak / 60 }) : t('{n} seconds', { n: step.speak }) })}
        <br />
        <span className="xs-muted">{t('Your text and feedback appear after you finish.')}</span>
      </p>
    </div>
  );
}

function PracticeNote({ t }) {
  return <p className="xs-only">{t('Shown in practice mode only')}</p>;
}

/* ---------------- 04 · Part 1.1 ---------------- */

function Part11(c) {
  const { t, step, phase, practice, speaking, prepLeft, speakLeft, pos, samePart } = c;
  const thinkDone = phase === 'speak' || phase === 'saving';
  return (
    <div className="xs-grid">
      <section className={`xs-panel sp-card ${speaking ? 'is-rec' : 'is-prep'}`}>
        <p className="xs-steps">
          <span className="xs-qpill">{t('Question {n} of {total}', { n: pos + 1, total: samePart.length })}</span>
          <span className="xs-steps__flow">
            <span className={phase === 'prep' ? 'is-now' : ''}>
              {t('Think {n}s', { n: step.prep })} {thinkDone && <SpIcon name="check" size={16} className="xs-tick" />}
            </span>
            <span aria-hidden="true">→</span>
            <span className={speaking ? 'is-now' : ''}>{t('Speak {n}s', { n: step.speak })}</span>
          </span>
        </p>
        <div className="xs-q">
          <Replay {...c} />
          <h1 className="sp-h2">{step.prompt}</h1>
        </div>
        <TimerRing
          left={speaking ? speakLeft : phase === 'prep' ? prepLeft : step.prep}
          total={speaking ? step.speak : step.prep}
          mode={speaking ? 'recording' : 'prep'}
          size={220}
          label={speaking ? undefined : t('to think')}
        />
        <Wave {...c} />
        <MicState {...c} />
        <Actions {...c} />
      </section>

      <aside className="xs-side">
        {practice && (
          <div className="xs-card sp-card">
            <h2 className="sp-h4">{t('Starters you can use')}</h2>
            <ul className="xs-starters">
              {STARTERS.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
            <PracticeNote t={t} />
          </div>
        )}
        {practice && (
          <div className="xs-card sp-card">
            <h2 className="sp-h4">{t('A good answer')}</h2>
            <ol className="xs-recipe">
              <li>{t('Answer the question in the first sentence.')}</li>
              <li>{t('Add a reason: “…because…”.')}</li>
              <li>{t('Add an example: “For example, last week I…”.')}</li>
            </ol>
          </div>
        )}
        <AimCard t={t} step={step} />
      </aside>
    </div>
  );
}

/* ---------------- 05 · Part 1.2 ---------------- */

function Part12(c) {
  const { t, step, steps, index, phase, practice, speaking, prepLeft, speakLeft, notes, setNotes, on, pos, samePart } = c;
  // The three questions of this picture set.
  const set = steps.map((s, i) => [s, i]).filter(([s]) => s.part === '1.2' && s.image === step.image);
  return (
    <div className="xs-p12">
      <header className="xs-head">
        <div className="xs-q">
          <Replay {...c} />
          <div>
            <h1 className="sp-h2">{step.prompt}</h1>
            <p className="xs-muted">
              {t('Question {n} of {total}', { n: pos + 1, total: samePart.length })} · {pos === 0 ? t('Compare the two pictures') : t('Give your opinion and a reason')}
            </p>
          </div>
        </div>
        {phase === 'prep' || phase === 'listen' ? (
          <PrepBar left={phase === 'prep' ? prepLeft : step.prep} total={step.prep} onStart={phase === 'prep' ? on.start : undefined} />
        ) : (
          <RecBar {...c} left={speakLeft} />
        )}
        {phase !== 'speak' && phase !== 'saving' && practice && phase === 'prep' && (
          <div className="xs-inline">
            <Button kind="secondary" icon={c.paused ? 'play' : 'pause'} onClick={() => on.pause(!c.paused)}>
              {c.paused ? t('Continue') : t('Pause')}
            </Button>
          </div>
        )}
        {phase === 'listen' && <Actions {...c} />}
      </header>

      <div className="xs-grid xs-grid--wide">
        <div className="xs-main">
          <figure className="xs-pics">
            {/* Each set is one photo with both pictures side by side. */}
            <img src={step.image} alt={t('Two pictures: {title}', { title: step.setTitle })} />
            <span className="xs-pic__badge xs-pic__badge--a" aria-hidden="true">
              A
            </span>
            <span className="xs-pic__badge xs-pic__badge--b" aria-hidden="true">
              B
            </span>
          </figure>
          <ol className="xs-qs">
            {set.map(([s, i], n) => (
              <li key={s.questionId} className={i === index ? 'is-now' : i < index ? 'is-done' : ''}>
                <b>Q{n + 1}</b> {s.prompt}
                {i < index && <SpIcon name="check" size={14} className="xs-tick" />}
              </li>
            ))}
          </ol>
          {speaking && <MicState {...c} />}
        </div>

        <aside className="xs-side">
          <label className="xs-card sp-card xs-notes">
            <span className="sp-h4">{t('Quick notes')}</span>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={4} placeholder={t('Only key words…')} />
          </label>
          {practice && (
            <div className="xs-card sp-card">
              <h2 className="sp-h4">{t('Comparing toolkit')}</h2>
              <div className="xs-chips">
                {TOOLKIT.map((x, i) => (
                  <span key={x} className={`xs-chip ${i % 2 ? 'xs-chip--coral' : ''}`}>
                    {x}
                  </span>
                ))}
              </div>
            </div>
          )}
          {practice && (
            <p className="xs-tip">
              <b>{t('Examiner tip:')}</b> {t('Don’t describe every detail. Say one thing that is the same, one that is different, then give your choice.')}
            </p>
          )}
          {!practice && <AimCard t={t} step={step} />}
        </aside>
      </div>
    </div>
  );
}

/** Coral strip while recording: live wave, time left, finish / start again. */
function RecBar(c) {
  const { t, left, step } = c;
  return (
    <div className="xs-rec">
      <span className="xs-rec__dot" aria-hidden="true" />
      <Wave {...c} bars={48} />
      <span className="xs-rec__time sp-num" role="timer" aria-label={t('{time} seconds left', { time: left })}>
        {clock(left)} <small>/ {clock(step.speak)}</small>
      </span>
      <Actions {...c} />
    </div>
  );
}

/* ---------------- 06 · Part 2 ---------------- */

function Part2(c) {
  const { t, step, phase, practice, speaking, prepLeft, speakLeft, plan, setPlan, on } = c;
  return (
    <div className="xs-grid xs-grid--p2">
      <div className="xs-card-side">
        <div className="xs-photo">{step.image ? <img src={step.image} alt="" /> : <span className="xs-photo__emoji">{step.emoji || '📖'}</span>}</div>
        <div className="xs-q">
          <Replay {...c} />
          <h1 className="sp-h3">{step.label}</h1>
        </div>
        <ol className="xs-numbered">
          {step.list.map((q, i) => (
            <li key={q}>
              <b>{i + 1}</b> {q}
            </li>
          ))}
        </ol>
      </div>

      <section className={`xs-panel xs-planner sp-card ${speaking ? 'is-rec' : 'is-prep'}`}>
        <div className="xs-planner__head">
          <div>
            <h2 className="sp-h3">{speaking ? t('Your plan') : t('Story planner')}</h2>
            <p className="xs-muted">{t('One line per step. You’ll see it while you speak.')}</p>
          </div>
          <div className="xs-planner__timer">
            <TimerRing
              left={speaking ? speakLeft : phase === 'prep' ? prepLeft : step.prep}
              total={speaking ? step.speak : step.prep}
              mode={speaking ? 'recording' : 'prep'}
              size={92}
              label=""
            />
            {phase === 'prep' && (
              <Button kind="voice" onClick={on.start} className="xs-ready">
                {t('I’m ready')}
              </Button>
            )}
          </div>
        </div>

        <ol className="xs-plan">
          {PLAN_STEPS.map(([title, hint], i) => (
            <li key={title} className={`xs-plan__step c${i}`}>
              <span className="xs-plan__n">{i + 1}</span>
              <b>{t(title)}</b>
              <small>{t(hint)}</small>
              {speaking ? (
                <p className="xs-plan__line">{plan[i] || '—'}</p>
              ) : (
                <input
                  value={plan[i]}
                  aria-label={t(title)}
                  maxLength={80}
                  onChange={(e) => setPlan(plan.map((x, j) => (j === i ? e.target.value : x)))}
                />
              )}
            </li>
          ))}
        </ol>

        {practice && (
          <div className="xs-helpers">
            <div className="xs-helper xs-helper--rose">
              <h3>{t('Tense helper')}</h3>
              {TENSES.map(([a, b, note]) => (
                <span key={b} className="xs-pillrow">
                  {a}
                  <b>{b}</b>
                  {note}
                </span>
              ))}
            </div>
            <div className="xs-helper xs-helper--amber">
              <h3>{t('Story links')}</h3>
              <p>{STORY_LINKS}</p>
            </div>
          </div>
        )}

        {speaking && <Wave {...c} />}
        <MicState {...c} />
        {phase === 'prep' ? (
          <p className="xs-next">
            <SpIcon name="mic" size={18} /> {t('Next: you speak for up to 2 minutes. The screen turns coral when recording starts.')}
          </p>
        ) : (
          <Actions {...c} />
        )}
        {phase === 'prep' && practice && (
          <Button kind="ghost" icon={c.paused ? 'play' : 'pause'} onClick={() => on.pause(!c.paused)} className="xs-pause">
            {c.paused ? t('Continue') : t('Pause')}
          </Button>
        )}
      </section>
    </div>
  );
}

/* ---------------- 07 · Part 3 ---------------- */

function Part3(c) {
  const { t, step, phase, practice, speaking, prepLeft, speakLeft, stance, setStance, usedPoints, toggleUsed, on } = c;
  // Which part of the answer the clock suggests now.
  const frac = speaking ? 1 - speakLeft / step.speak : -1;
  let acc = 0;
  const nowIdx = speaking ? STRUCTURE.findIndex(([, share]) => (acc += share) > frac) : -1;
  const stances = [
    ['agree', 'I agree'],
    ['depends', 'It depends'],
    ['disagree', 'I disagree'],
  ];
  return (
    <div className="xs-p3">
      <header className="xs-head xs-head--center">
        <p className="xs-kicker">{t('Discuss both sides, then give your opinion')}</p>
        <div className="xs-q xs-q--center">
          <Replay {...c} />
          <h1 className="sp-h2">“{step.prompt}”</h1>
        </div>
        {(phase === 'prep' || phase === 'listen') && <PrepBar left={phase === 'prep' ? prepLeft : step.prep} total={step.prep} onStart={phase === 'prep' ? on.start : undefined} />}
        {phase === 'listen' && <Actions {...c} />}
      </header>

      <div className="xs-grid">
        <div className="xs-main">
          <div className="xs-stance" role="radiogroup" aria-label={t('Your opinion')}>
            {stances.map(([k, l]) => (
              <button key={k} type="button" role="radio" aria-checked={stance === k} className={stance === k ? 'is-on' : ''} onClick={() => setStance(stance === k ? '' : k)}>
                {t(l)}
              </button>
            ))}
          </div>
          <div className="xs-sides">
            {['for', 'against'].map((side) => (
              <div key={side} className={`xs-col xs-col--${side}`}>
                <h2 className="sp-h4">
                  <SpIcon name={side === 'for' ? 'plus' : 'minus'} size={18} /> {side === 'for' ? t('For') : t('Against')}
                </h2>
                {step.table[side].map((p, i) => {
                  const k = `${side}${i}`;
                  const on2 = usedPoints.includes(k);
                  return (
                    <button key={k} type="button" className={`xs-point ${on2 ? 'is-used' : ''}`} aria-pressed={on2} onClick={() => toggleUsed(k)}>
                      {p}
                      {on2 && <small>✓ {t('You used this point')}</small>}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
          <p className="xs-muted xs-center">{t('Tap a point when you have used it.')}</p>
          {speaking && (
            <div className="xs-wavebox">
              <Wave {...c} />
            </div>
          )}
          <MicState {...c} />
        </div>

        <aside className="xs-side">
          {practice ? (
            <div className="xs-card sp-card">
              <h2 className="sp-h4">{t('Structure coach')}</h2>
              <p className="xs-muted sp-body-s">{t('A good order, with a suggested time for each part.')}</p>
              <ol className="xs-coach">
                {STRUCTURE.map(([name], i) => (
                  <li key={name} className={i < nowIdx ? 'is-done' : i === nowIdx ? 'is-now' : ''}>
                    <span className="xs-coach__dot" aria-hidden="true">
                      {i < nowIdx && <SpIcon name="check" size={14} />}
                    </span>
                    {t(name)}
                    {i === nowIdx && <span className="sp-sr"> — {t('now')}</span>}
                  </li>
                ))}
              </ol>
            </div>
          ) : speaking ? (
            <div className="xs-card sp-card xs-center">
              <TimerRing left={speakLeft} total={step.speak} mode="recording" size={160} />
            </div>
          ) : (
            <AimCard t={t} step={step} />
          )}
          {practice && (
            <div className="xs-c1">
              <h2 className="sp-h4">{t('Say it like a C1 speaker')}</h2>
              {C1.map((x) => (
                <p key={x}>{x}</p>
              ))}
            </div>
          )}
          {(phase === 'speak' || phase === 'saving') && <Actions {...c} />}
          {phase === 'prep' && practice && (
            <Button kind="secondary" icon={c.paused ? 'play' : 'pause'} onClick={() => on.pause(!c.paused)}>
              {c.paused ? t('Continue') : t('Pause')}
            </Button>
          )}
        </aside>
      </div>
    </div>
  );
}
