// Shared bits of the step screens: find the step from the address, the small top lines.
import { Link, useParams } from 'react-router-dom';
import { useT } from '../../../../i18n/index.js';
import { useStair } from '../../lib/store.js';
import { allSteps } from '../../lib/stair.js';
import { ZS_PATHS } from '../../routes.js';
import { partLabel } from '../../ui/StepDetailPanel.jsx';
import ZIcon from '../../ui/Icon.jsx';

/** The step named in the address (/step/:id), with its stair. step is null if there is none. */
export function useStep() {
  const { id } = useParams();
  const data = useStair();
  const steps = allSteps(data.stair);
  const step = steps.find((s) => s.id === id) || null;
  const next = step ? steps.find((s) => s.n === step.n + 1) || null : null;
  return { ...data, step, next };
}

/** "Home / Part 1 / Step 5" (laptop) and a "← Home" link (phones). */
export function StepCrumb({ step }) {
  const t = useT();
  const part = partLabel(t, step.part);
  return (
    <nav className="zs-crumb" aria-label={t('Breadcrumb')}>
      <Link to={ZS_PATHS.home} className="zs-crumb__home">
        <ZIcon name="chevron-left" size={14} stroke={2.4} />
        {t('Home')}
      </Link>
      {part && (
        <>
          <span aria-hidden="true">/</span>
          <span>{part}</span>
        </>
      )}
      <span aria-hidden="true">/</span>
      <span aria-current="page">{t('Step {n}', { n: step.n })}</span>
    </nav>
  );
}

/**
 * Top line while answering: Exit step · "Part 1.1 · Step 5 · Daily routine" · progress pills.
 * states: one per question — 'done' | 'now' | 'todo'.
 */
export function StepBar({ step, states, label, exitTo }) {
  const t = useT();
  const part = partLabel(t, step.part);
  return (
    <div className="zs-stepbar">
      <Link to={exitTo || ZS_PATHS.step(step.id)} className="zs-btn zs-btn--secondary zs-stepbar__exit">
        {t('Exit step')}
      </Link>
      <span className="zs-stepbar__where">
        {part ? `${part} · ` : ''}
        {t('Step {n}', { n: step.n })} · {t(step.title)}
      </span>
      {states.length > 0 && (
        <div className="zs-stepbar__progress">
          <span className="zs-stepbar__pills" aria-hidden="true">
            {states.map((s, i) => (
              <span key={i} className={`is-${s}`} />
            ))}
          </span>
          <span className="zs-stepbar__label">{label}</span>
        </div>
      )}
    </div>
  );
}
