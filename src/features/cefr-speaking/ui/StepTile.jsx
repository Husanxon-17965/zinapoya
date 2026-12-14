// One step on My stair (spec S18). Tiles get taller left to right, so a block looks like stairs.
// done = filled with the type colour · now = outlined in the type colour with a soft glow · locked = grey.
import { useT } from '../../../i18n/index.js';
import ZIcon from './Icon.jsx';
import { STEP_TYPES } from '../lib/stair.js';


/** Three stars; the ones not earned are faded so 2 and 3 stars look different even when small. */
export function Stars({ n }) {
  return (
    <>
      {[0, 1, 2].map((i) => (
        <span key={i} className={i < n ? 'zs-star' : 'zs-star is-off'}>
          ★
        </span>
      ))}
    </>
  );
}

export default function StepTile({ step, index, selected, onPick }) {
  const t = useT();
  const type = STEP_TYPES[step.type];
  const stateWord = step.state === 'done' ? t('passed, {n} of 3 stars', { n: step.stars }) : step.state === 'now' ? (step.warmup ? t('next, warm-up first') : t('next')) : t('locked');
  return (
    <button
      type="button"
      className={`zs-tile is-${step.state} ${selected ? 'is-selected' : ''}`}
      style={{ '--type': type.colour, height: `${74 + index * 6}px` }}
      aria-pressed={selected}
      aria-label={`${t('Step {n}', { n: step.n })}, ${t(type.name)}, ${stateWord}`}
      onClick={() => onPick(step)}
    >
      <ZIcon name={type.icon} size={20} className="zs-tile__icon" />
      <span className="zs-tile__n">{step.n}</span>
      <span className="zs-tile__stars" aria-hidden="true">
        {step.state === 'done' ? <Stars n={step.stars} /> : step.state === 'now' ? (step.warmup ? t('WARM-UP') : t('NEXT')) : ''}
      </span>
    </button>
  );
}
