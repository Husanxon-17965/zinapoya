// Step types `check` (Checkpoint, steps 8 and 16) and `final` (Stair test, step 24), spec 4.2.
//   check: 2 short Part 1.1 questions + one question of the block's part, marked by the AI;
//          pass = overall ≥ the level's pass score and no part below 30. Saved as 'stair' answers.
//   final: the full mock test (8 answers, saved as a real mock test: it moves the "You" marker, +30 XP);
//          pass = score ≥ the next level's minimum (B2 = 51) → level up (StepPassed offers the next stair).
// Runs on the practice runner in exam mode (pages/practice/PracticeRun.jsx Run). Without the AI
// (signed out / AI off) the step still works on clearly labelled sample scores, like the speaking steps.
import { useEffect, useMemo, useRef, useState } from 'react';
import { useT } from '../../../../../i18n/index.js';
import { mockExamSteps } from '../../../../../shared/lib/steps.js';
import { sampleScore } from '../../../data/stepContent.js';
import { forgetAnswers, useAnswers } from '../../../lib/answer.js';
import { PART_ORDER, liveReport } from '../../../lib/mock.js';
import { checkpointSteps, testResult } from '../../../lib/stepTypes.js';
import { update, useStair } from '../../../lib/store.js';
import { ScoreRing } from '../../../ui/voice.jsx';
import AnswerResult from '../../practice/AnswerResult.jsx';
import { Run } from '../../practice/PracticeRun.jsx';
import { StepBar } from '../common.jsx';
import { StepIntro, useFinish } from './shared.jsx';
import '../../practice/practice.css';
import '../../mock/mock.css';

const DONE = ['done', 'silent', 'error', 'no-ai', 'signed-out'];
const NO_AI = ['no-ai', 'signed-out'];

function Result({ step, steps, runId, final }) {
  const t = useT();
  const finish = useFinish(step);
  const { user } = useStair();
  const keys = useMemo(() => steps.map((_, i) => `${runId}-${i}`), [steps, runId]);
  const answers = useAnswers(keys).filter(Boolean);
  const settled = answers.length > 0 && answers.every((a) => DONE.includes(a.status));
  const sample = answers.length > 0 && answers.every((a) => NO_AI.includes(a.status));
  const report = liveReport(answers.map((a) => ({ part: a.step.part, scores: a.status === 'done' ? a.scores : null })));
  // Real: the AI marks. Sample (no AI at all): a sample score from how long each answer was.
  const res = sample
    ? testResult(answers.map((a, i) => ({ part: a.step.part, score: sampleScore(i, Math.min(1, (a.duration || 0) / (a.step.speak || 30))) })))
    : { overall: report.score ?? 0, parts: report.parts, minPart: Math.min(...Object.values(report.parts).filter((v) => v != null), 75) };
  const marked = sample ? answers.length : report.marked;
  const [avgReq, partReq] = step.requirements;
  const applied = useRef(false);

  function done() {
    // The stair test is a real mock test: it moves the "You" marker (+30 XP), like the Mock test page.
    if (final && !sample && marked && !applied.current) {
      applied.current = true;
      update((s) => ({ ...s, user: { ...s.user, score: res.overall, lastMock: runId, xpWeek: (s.user.xpWeek || 0) + 30 } }));
    }
    const results = [{ req: avgReq, got: res.overall, ok: marked > 0 && res.overall >= avgReq.target, scores: Object.values(res.parts).filter((v) => v != null) }];
    if (partReq) results.push({ req: partReq, got: res.minPart, ok: marked > 0 && res.minPart >= partReq.target });
    finish(results, { marking: sample ? 'sample' : 'ai', parts: res.parts });
  }

  return (
    <div className="zs-page zs-prun zs-mockrep">
      <StepBar step={step} states={[]} exitTo="/cefr/speaking/stair" />
      <div className="zs-mockrep__head">
        <div>
          <span className="zs-label">{final ? t('Stair test') : t('Checkpoint')}</span>
          <h1 className="zs-title">{settled && marked ? t('Your score: {n} of 75', { n: res.overall }) : t('Your answers are in')}</h1>
          <p className="zs-muted" aria-live="polite">
            {!settled
              ? t('The AI is marking your answers · {m} of {n} done', { m: answers.filter((a) => DONE.includes(a.status)).length, n: answers.length })
              : sample
                ? t('Sample scores: log in on the live site for real AI marks.')
                : marked
                  ? t('All marked. You need {n}.', { n: avgReq.target })
                  : t('Your answers are saved, but none could be marked.')}
          </p>
        </div>
        {settled && marked > 0 && <ScoreRing score={res.overall} />}
      </div>
      {settled && marked > 0 && (
        <section className="zs-card zs-ty__parts">
          {PART_ORDER.filter((p) => res.parts[p] != null)
            .map((p) => [p, res.parts[p]])
            .map(([p, v]) => (
              <div key={p} className={`zs-ty__part ${partReq && v < partReq.target ? 'is-low' : ''}`}>
                <span>{t('Part {n}', { n: p })}</span>
                <i style={{ width: `${(v / 75) * 100}%` }} />
                <b>{v}</b>
              </div>
            ))}
        </section>
      )}
      {!sample &&
        answers.map((a, i) => <AnswerResult key={keys[i]} answerKey={keys[i]} step={a.step} n={i + 1} total={steps.length} level={user.level} goal={user.goal} startOpen={false} />)}
      <div className="zs-prun__again">
        <button type="button" className="zs-btn zs-btn--primary" disabled={!settled} onClick={done}>
          {settled ? t('See my step result') : t('The AI is still marking…')}
          {settled && ' →'}
        </button>
      </div>
    </div>
  );
}

export default function TestStep({ step, stair }) {
  const t = useT();
  const final = step.type === 'final';
  const steps = useMemo(() => (final ? mockExamSteps() : checkpointSteps(step.block)), [final, step.block]);
  const runId = useRef(`${final ? 'final' : 'check'}-${step.n}-${Date.now()}`).current;
  const [phase, setPhase] = useState('intro'); // intro | run | result

  useEffect(() => () => forgetAnswers(runId), [runId]);

  if (phase === 'run') {
    return <Run steps={steps} mode="mock" attemptMode={final ? 'mock' : 'stair'} testName={final ? t('Stair test') : t('Checkpoint')} runId={runId} onFinish={() => setPhase('result')} />;
  }
  if (phase === 'result') return <Result step={step} steps={steps} runId={runId} final={final} />;

  const parts = [...new Set(steps.map((s) => s.part))];
  return (
    <StepIntro
      step={step}
      title={final ? t('Stair test: {from} → {to}', { from: stair.from, to: stair.to }) : t('Checkpoint {n}', { n: step.block + 1 })}
      lines={
        final
          ? [t('The full mock test: all 4 parts, {n} answers, about 15 minutes.', { n: steps.length }), t('Score {n} or more and you move up to {to}.', { n: step.requirements[0].target, to: stair.to })]
          : [t('A short test of this block: {n} questions (Part {p}).', { n: steps.length, p: parts.join(', ') }), t('Exam mode: real timers, no hints. The AI marks every answer.')]
      }
      action={
        <button type="button" className="zs-btn zs-btn--primary zs-btn--block" onClick={() => setPhase('run')}>
          {final ? t('Start the stair test') : t('Start the checkpoint')}
        </button>
      }
    />
  );
}
