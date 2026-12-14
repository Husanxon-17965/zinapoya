// Right panel on My stair (spec S18): the selected step's type, title, minutes, part, status,
// What you do, To pass this step, the stars rule, Not passed? help, and one button
// (or "Opens after step N" when it is locked).
import { forwardRef } from 'react';
import { Link } from 'react-router-dom';
import { useT } from '../../../i18n/index.js';
import ZIcon from './Icon.jsx';
import { STEP_TYPES } from '../lib/stair.js';
import { levelMin } from '../lib/levels.js';
import { ZS_PATHS } from '../routes.js';
import { Stars } from './StepTile.jsx';

export function partLabel(t, part) {
  if (!part) return null;
  if (part === 'all') return t('All parts');
  return t('Part {n}', { n: part });
}

const StepDetailPanel = forwardRef(function StepDetailPanel({ step, stair }, ref) {
  const t = useT();
  const type = STEP_TYPES[step.type];
  const status =
    step.state === 'done' ? (
      <>
        {t('Passed')}&nbsp;
        <span aria-hidden="true">
          <Stars n={step.stars} />
        </span>
        <span className="zs-sr">{t('{n} of 3 stars', { n: step.stars })}</span>
      </>
    ) : step.state === 'now' ? (
      step.tries > 0 ? t('Next · try {n}', { n: step.tries + 1 }) : t('Your next step')
    ) : (
      t('Locked')
    );
  const part = partLabel(t, step.part);

  return (
    <aside ref={ref} className={`zs-detail zs-card is-${step.state}`} style={{ '--type': type.colour }} aria-label={t('Step details')} aria-live="polite">
      <div className="zs-detail__head">
        <span className="zs-detail__icon">
          <ZIcon name={type.icon} size={24} />
        </span>
        <div>
          <span className="zs-label">
            {t('Step {n}', { n: step.n })} · {t(type.name)}
          </span>
          <h2 className="zs-detail__title">{t(step.title)}</h2>
        </div>
      </div>

      <div className="zs-detail__chips">
        <span>{t('{n} min', { n: step.minutes })}</span>
        {part && <span>{part}</span>}
        <span className={`zs-detail__status is-${step.state}`}>{status}</span>
      </div>

      <div>
        <h3 className="zs-detail__h">{t('What you do')}</h3>
        <p className="zs-soft">{t(type.what, { n: levelMin(stair.to), level: stair.to })}</p>
      </div>

      <div className="zs-detail__rules">
        <h3 className="zs-detail__h">{t('To pass this step')}</h3>
        <ul>
          {step.requirements.map((r) => (
            <li key={r.label}>
              <span className="zs-detail__box" aria-hidden="true" />
              {t(r.label, { n: r.target })}
            </li>
          ))}
        </ul>
      </div>

      <p className="zs-detail__note">
        <b>{t('Stars:')}</b> {t('★★★ pass with no help · ★★ pass with hints · ★ pass on a guided retry.')}
      </p>
      <p className="zs-detail__note">
        <b>{t('Not passed?')}</b> {t(type.help)}
      </p>
      {step.warmup && (
        <p className="zs-detail__note">
          <b>{t('Warm-up first.')}</b> {t('This step was hard 3 times in a row, so the coach added a short, easier warm-up before it.')}
        </p>
      )}

      {step.state === 'locked' ? (
        <div className="zs-btn zs-btn--block" aria-disabled="true">
          {t('Opens after step {n}', { n: step.n - 1 })}
        </div>
      ) : (
        <Link to={step.warmup ? `${ZS_PATHS.step(step.id)}/warmup` : ZS_PATHS.step(step.id)} className="zs-btn zs-btn--primary zs-btn--block">
          {step.state === 'done' ? t('Do it again') : step.warmup ? t('Start the warm-up') : step.tries > 0 ? t('Try again') : t(type.cta)}
        </Link>
      )}
    </aside>
  );
});

export default StepDetailPanel;
