// "Next step" card on Home (spec S04): label, title, one line, 24-segment bar, the Start step button,
// and what comes after, with a link to all 24 steps.
import { Link } from 'react-router-dom';
import { useT } from '../../../i18n/index.js';
import ZIcon from './Icon.jsx';
import { STEP_TYPES, allSteps } from '../lib/stair.js';
import { ZS_PATHS } from '../routes.js';
import './cards.css';

/** The 24 small segments: passed = teal, current = its type colour, the rest empty. */
export function StairSegments({ stair, summary }) {
  const t = useT();
  return (
    <div className="zs-segs" role="img" aria-label={t('{n} of {total} steps passed on this stair', { n: summary.passed, total: summary.total })}>
      {allSteps(stair).map((s) => (
        <span
          key={s.id}
          className={`zs-segs__seg is-${s.state}`}
          style={s.state === 'now' ? { background: STEP_TYPES[s.type].textVar } : undefined}
        />
      ))}
    </div>
  );
}

export default function NextStepCard({ stair, summary }) {
  const t = useT();
  const step = summary.current;

  if (!step) {
    return (
      <div className="zs-next">
        <span className="zs-label">{t('Stair finished')}</span>
        <h2 className="zs-next__title">{t('You passed all {n} steps.', { n: summary.total })}</h2>
        <Link to={ZS_PATHS.stair} className="zs-btn zs-btn--primary zs-next__go">
          {t('See my stair')}
        </Link>
      </div>
    );
  }

  const type = STEP_TYPES[step.type];
  const firstRule = step.requirements[0];
  const then = summary.upNext.map((s) => t(STEP_TYPES[s.type].name).toLowerCase());
  return (
    <div className="zs-next">
      <span className="zs-label zs-next__label" style={{ color: type.textVar }}>
        {t('Next step')} · {t('{n} of {total}', { n: step.n, total: summary.total })} · {t(type.name)}
      </span>
      <h2 className="zs-next__title">{t(step.title)}</h2>
      {step.warmup ? (
        <p className="zs-next__line">{t('This step was hard 3 times in a row, so the coach added a short warm-up first. About 2 minutes.')}</p>
      ) : (
        <p className="zs-next__line">
          {t(type.short)} {t('About {n} minutes.', { n: step.minutes })}
          {firstRule && (
            <>
              {' '}
              {t('Pass:')} {t(firstRule.label, { n: firstRule.target }).replace(/^./, (c) => c.toLowerCase())}.
            </>
          )}
        </p>
      )}
      <StairSegments stair={stair} summary={summary} />
      <Link to={step.warmup ? `${ZS_PATHS.step(step.id)}/warmup` : ZS_PATHS.step(step.id)} className="zs-btn zs-btn--primary zs-next__go">
        <ZIcon name="play" size={16} />
        {step.warmup ? t('Start the warm-up') : step.tries > 0 ? t('Try again') : t('Start step')}
      </Link>
      <p className="zs-next__then">
        {then.length > 0 && (
          <>
            {t('Then:')} {then.join(', ')}…{' '}
          </>
        )}
        <Link to={ZS_PATHS.stair}>{t('See all {n} steps', { n: summary.total })}</Link>
      </p>
    </div>
  );
}
