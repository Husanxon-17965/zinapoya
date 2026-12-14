// S19 Step not passed yet: a friendly page that never says "failed" (spec S19, 4.4).
// Score ring and "N points to go", the rules with ✓ / ✕ and what the student got, then
// "Pick a quick fix" (the coach marks the best one) and one main button "<fix>, then try again".
// After 3 hard tries in a row the coach adds a warm-up instead, and the main button opens it.
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useT } from '../../../../i18n/index.js';
import { blockWords } from '../../data/stepContent.js';
import { useRun } from '../../lib/run.js';
import { STEP_TYPES } from '../../lib/stair.js';
import { WARMUP_AFTER, bestFix, fixesFor, gap, pointsToGo } from '../../lib/help.js';
import { ZS_PATHS } from '../../routes.js';
import ZIcon from '../../ui/Icon.jsx';

/** The latest attempt that did not pass: this run's result, or the saved one after a reload. */
export function useLastMiss(step) {
  const run = useRun(step.id);
  if (run?.result && !run.result.passed) return run.result;
  if (step.last && !step.last.passed) return step.last;
  return null;
}

/** Ring like the design: value of max, amber, "need N" under the number. */
function NeedRing({ value, max, need }) {
  const t = useT();
  const r = 52;
  const len = 2 * Math.PI * r;
  const done = Math.max(0, Math.min(1, value / max)) * len;
  return (
    <div className="zs-needring" role="img" aria-label={t('You got {n}, you need {m}', { n: value, m: need })}>
      <svg width="124" height="124" viewBox="0 0 124 124" aria-hidden="true">
        <circle cx="62" cy="62" r={r} fill="none" stroke="var(--track)" strokeWidth="12" />
        <circle cx="62" cy="62" r={r} fill="none" stroke="var(--amber)" strokeWidth="12" strokeLinecap="round" strokeDasharray={`${done} ${len}`} transform="rotate(-90 62 62)" />
      </svg>
      <div className="zs-needring__in">
        <strong>{value}</strong>
        <small>{t('need {n}', { n: need })}</small>
      </div>
    </div>
  );
}

/** "You got 34 (36, 31, 35)" and friends: what the student actually did for one rule. */
function gotText(t, r) {
  switch (r.req.kind) {
    case 'avgScore':
      return r.scores?.length > 1 ? t('You got {n} ({list})', { n: r.got, list: r.scores.join(', ') }) : t('You got {n}', { n: r.got });
    case 'useWords':
      return t('You used {n}', { n: r.got });
    case 'quizCorrect':
      return t('You got {n} of {total}', { n: r.got, total: r.total ?? 6 });
    case 'gameTarget':
      return r.got ? t('Target reached') : t('Target not reached yet');
    case 'partMin':
      return t('Your lowest part: {n}', { n: r.got });
    case 'matchPct':
      return r.said != null ? t('You said {n} of {total}', { n: r.said, total: r.total }) : t('You got {n}%', { n: r.got });
    default:
      return t('You got {n}', { n: r.got });
  }
}

/** The big line: "So close. 4 points to go." — always about what is left, never "failed". */
function headline(t, step, res) {
  const toGo = pointsToGo(res.results);
  const main = res.results[0];
  if (toGo && main.req.kind === 'avgScore') {
    return gap(main) <= 0.2 ? t('So close. {n} points to go.', { n: toGo }) : t('Not there yet. {n} points to go.', { n: toGo });
  }
  if (toGo) return toGo === 1 ? t('So close. One more right answer.') : t('Nearly. {n} more right answers.', { n: toGo });
  const other = res.results.find((r) => !r.ok);
  if (other?.req.kind === 'useWords') return t('So close. Use {n} more new word.', { n: other.req.target - other.got });
  if (other?.req.kind === 'matchPct' && other.said != null) return t('So close. Say {n} more words.', { n: other.total - other.said });
  return t('Not passed yet. You are close.');
}

export default function StepHelp({ step, stair }) {
  const t = useT();
  const navigate = useNavigate();
  const res = useLastMiss(step);
  const fixes = fixesFor(step.type);
  const [pick, setPick] = useState(() => (res ? bestFix(step.type, res.results) : null));

  // Passed meanwhile, or nothing to show (opened by hand): back to the step.
  if (step.state === 'done' || !res) return <Navigate to={ZS_PATHS.step(step.id)} replace />;

  const type = STEP_TYPES[step.type];
  const best = bestFix(step.type, res.results);
  const main = res.results.find((r) => r.req.kind === 'avgScore' || r.req.kind === 'quizCorrect');
  const warmup = step.warmup && fixes.length > 0;
  const chosen = fixes.find((f) => f.id === pick) || fixes[0];
  const nWords = step.type === 'words' ? 6 : blockWords(step.block).length;
  const fill = (s) => t(s, { n: nWords, level: stair.to });
  const para =
    step.type === 'speak'
      ? res.shortAnswers
        ? t('Some answers were very short, and silence costs more than a small mistake. Pick one quick fix below, then try again. You can retry as many times as you like.')
        : t('Your ideas were good. A few small things held the score back. Pick one quick fix below, then try again. You can retry as many times as you like.')
      : t('You are nearly there. Pick one quick fix below, then try again. You can retry as many times as you like.');

  return (
    <div className="zs-page zs-help">
      <Link to={ZS_PATHS.stair} className="zs-help__back">
        <ZIcon name="chevron-left" size={14} stroke={2.4} />
        {t('My stair')} · {t('Step {n}', { n: step.n })} · {t(type.name)}
      </Link>

      <section className="zs-card zs-help__head">
        {main && <NeedRing value={main.got} max={main.req.kind === 'avgScore' ? 75 : main.total ?? 6} need={main.req.target} />}
        <div className="zs-help__headtext">
          <span className="zs-help__kicker">{t('Not passed yet')}</span>
          <h1 className="zs-help__title">{headline(t, step, res)}</h1>
          <p className="zs-soft">{warmup ? t('This step was hard {n} times in a row. That is normal: it means the step is a stretch for you right now.', { n: WARMUP_AFTER }) : para}</p>
        </div>
      </section>

      <section className="zs-help__reqs" aria-label={t('Requirements')}>
        {res.results.map((r) => (
          <div key={r.req.kind} className={`zs-card zs-help__req ${r.ok ? 'is-ok' : 'is-miss'}`}>
            <span className="zs-help__mark" aria-hidden="true">
              {r.ok ? '✓' : '✕'}
            </span>
            <div>
              <b>{t(r.req.label, { n: r.req.target })}</b>
              <span className="zs-muted">
                <span className="zs-sr">{r.ok ? t('Done.') : t('Not yet.')} </span>
                {gotText(t, r)}
              </span>
            </div>
          </div>
        ))}
      </section>

      {warmup ? (
        <>
          <section className="zs-card zs-help__warmup">
            <span className="zs-help__warmup-icon" aria-hidden="true">
              <ZIcon name="flame" size={22} />
            </span>
            <div>
              <h2>{t('The coach added a short warm-up')}</h2>
              <p className="zs-soft">
                {step.type === 'speak'
                  ? t('One easy question with more time to get ready and a lower pass mark. Pass it, and step {n} opens again with new questions.', { n: step.n })
                  : t('Go through the 6 words once more and say each one. Pass it, and step {n} opens again.', { n: step.n })}
              </p>
            </div>
          </section>
          <div className="zs-help__actions">
            <Link to={`${ZS_PATHS.step(step.id)}/warmup`} className="zs-btn zs-btn--primary">
              {t('Start the warm-up · 2 min')}
            </Link>
            <Link to={ZS_PATHS.stair} className="zs-btn zs-btn--secondary">
              {t('See my stair')}
            </Link>
          </div>
        </>
      ) : !fixes.length ? (
        // Step types without quick fixes (game, listen, structure, fix, check, final): just try again.
        <div className="zs-help__actions">
          <Link to={ZS_PATHS.step(step.id)} className="zs-btn zs-btn--primary">
            {t('Try again')}
          </Link>
          <Link to={ZS_PATHS.stair} className="zs-btn zs-btn--secondary">
            {t('See my stair')}
          </Link>
          <span className="zs-muted zs-help__rule">{t('You can retry as many times as you like. Passing on a retry still counts: you get ★.')}</span>
        </div>
      ) : (
        <>
          <section className="zs-help__fixes" aria-label={t('Quick fixes')}>
            <h2 className="zs-help__fixes-h">
              {t('Pick a quick fix')} <span className="zs-muted">· {t('the coach suggests one')}</span>
            </h2>
            <div role="radiogroup" aria-label={t('Quick fixes')} className="zs-help__fixlist">
              {fixes.map((f) => (
                <button key={f.id} type="button" role="radio" aria-checked={pick === f.id} className="zs-help__fix" onClick={() => setPick(f.id)}>
                  <span className="zs-help__fixicon" style={{ background: f.colour }} aria-hidden="true">
                    <ZIcon name={f.icon} size={22} />
                  </span>
                  <span className="zs-help__fixtext">
                    <span className="zs-help__fixtop">
                      <b>{fill(f.title)}</b>
                      <span className="zs-muted">{t('{n} min', { n: f.mins })}</span>
                      {f.id === best && <span className="zs-help__best">{t('Best for you')}</span>}
                    </span>
                    <span className="zs-soft">{fill(f.what)}</span>
                  </span>
                  <span className="zs-help__radio" aria-hidden="true" />
                </button>
              ))}
            </div>
          </section>

          <div className="zs-help__actions">
            <button type="button" className="zs-btn zs-btn--primary" onClick={() => navigate(`${ZS_PATHS.step(step.id)}/help/${chosen.id}`)}>
              {t(chosen.cta)}
            </button>
            <Link to={ZS_PATHS.step(step.id)} className="zs-btn zs-btn--secondary">
              {t('Try again now, no fix')}
            </Link>
            <span className="zs-muted zs-help__rule">
              {step.type === 'speak'
                ? t('A retry uses new questions on the same topic, with hints on. Passing on a retry still counts: you get ★.')
                : t('A retry gives a hint in the quiz. Passing on a retry still counts: you get ★.')}
            </span>
          </div>
          <p className="zs-help__note">
            <b>{t('If a step is hard {n} times in a row,', { n: WARMUP_AFTER })}</b>{' '}
            {t('the coach adds a short warm-up before it. You are never stuck.')}{' '}
            <span className="zs-muted">{t('Hard tries in a row: {n} of {m}.', { n: step.fails, m: WARMUP_AFTER })}</span>
          </p>
        </>
      )}
    </div>
  );
}
