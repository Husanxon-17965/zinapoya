// Pieces shared by the step types built on 2026-12-15 (game, listen, structure, fix, check, final).
import { useNavigate } from 'react-router-dom';
import { useT } from '../../../../../i18n/index.js';
import { STEP_TYPES } from '../../../lib/stair.js';
import { finishStep } from '../../../lib/run.js';
import { ZS_PATHS } from '../../../routes.js';
import { StepBar } from '../common.jsx';
import './types.css';

/** The intro card of a step: type chip, title, what to do (one line each), the rules, one main button. */
export function StepIntro({ step, title, lines = [], action, children }) {
  const t = useT();
  const type = STEP_TYPES[step.type];
  return (
    <div className="zs-page zs-ty">
      <StepBar step={step} states={[]} exitTo={ZS_PATHS.stair} />
      <section className="zs-card zs-ty__intro">
        <span className="zs-ty__chip" style={{ '--ty': type.colour }}>
          {t(type.name)} · {t('{n} min', { n: type.minutes })}
        </span>
        <h1 className="zs-ty__title">{title}</h1>
        <ul className="zs-ty__lines">
          {lines.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
        {children}
        <div className="zs-ty__rules">
          <span className="zs-label">{t('To pass')}</span>
          {step.requirements.map((r) => (
            <p key={r.kind}>✓ {t(r.label, { n: r.target })}</p>
          ))}
        </div>
        {action}
      </section>
    </div>
  );
}

/** Save the step and go to its result (S08 passed / S19 help). */
export function useFinish(step) {
  const navigate = useNavigate();
  return (results, extra = {}) => {
    const res = finishStep(step, { hintsUsed: false, results, extra });
    navigate(`${ZS_PATHS.step(step.id)}/${res.passed ? 'passed' : 'help'}`, { replace: true });
    return res;
  };
}

/** Progress dots: one per item, done / now / todo, with a short label. */
export function Dots({ n, now, ok = [], label }) {
  return (
    <div className="zs-ty__dots">
      <span aria-hidden="true">
        {Array.from({ length: n }, (_, i) => (
          <i key={i} className={i < now ? (ok[i] ? 'is-ok' : 'is-miss') : i === now ? 'is-now' : ''} />
        ))}
      </span>
      <b>{label}</b>
    </div>
  );
}
