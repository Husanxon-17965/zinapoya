// The staircase image with a level chip on each riser, plus "You · 44/75" and "Goal B2" tags (spec 7).
// The image always keeps its 1019 × 491 shape, so the chips stay on their steps at every width.
// Phones: the chips would be too small on the picture, so they move to one row under it (design-source/Phone).
import { useT } from '../../../i18n/index.js';
import { LEVEL_COLOURS, LEVEL_IDS } from '../lib/levels.js';
import './cards.css';

// Chip positions in % of the image box (spec 7), anchored at translate(-15%, -50%).
const CHIP_AT = {
  A1: [8.85, 78],
  A2: [17.31, 64.15],
  B1: [26.09, 49.29],
  B2: [33.82, 36.86],
  C1: [40.89, 28.11],
  C2: [45.8, 16.29],
};
const SUB = { A1: 'Beginner', A2: 'Elementary', B1: '38–50', B2: '51–64', C1: '65–75', C2: 'Mastery' };

// The "You" and "Goal" tags sit up and to the right of their level's chip. These offsets put them
// exactly where spec 7 says for B1 → B2 — (33%, 26%) and (33%, 8%) — and follow other levels the same way.
const youAt = (level) => [CHIP_AT[level][0] + 6.91, Math.max(4, CHIP_AT[level][1] - 23.29)];
const goalAt = (level) => [CHIP_AT[level][0] - 0.82, Math.max(4, CHIP_AT[level][1] - 28.86)];

export const HERO_SRC = '/images/stair-hero.png';

export default function StairHero({ level, goal, score, eager = true }) {
  const t = useT();
  const you = CHIP_AT[level] ? youAt(level) : null;
  const target = CHIP_AT[goal] ? goalAt(goal) : null;
  return (
    <div className="zs-hero">
      <div className="zs-hero__box">
        <img
          className="zs-hero__img"
          src={HERO_SRC}
          width="1019"
          height="491"
          alt={level ? t('Your CEFR staircase from A1 to C2. You are on {level}. Your goal is {goal}.', { level, goal }) : t('The CEFR staircase from A1 to C2.')}
          loading={eager ? 'eager' : 'lazy'}
          fetchPriority={eager ? 'high' : 'auto'}
          decoding="async"
        />
        {LEVEL_IDS.map((id) => (
          <span
            key={id}
            className="zs-hero__chip"
            aria-hidden="true"
            style={{ left: `${CHIP_AT[id][0]}%`, top: `${CHIP_AT[id][1]}%`, '--lv': LEVEL_COLOURS[id] }}
          >
            {id}
            <small>{t(SUB[id])}</small>
          </span>
        ))}
        {you && (
          <span className="zs-hero__tag zs-hero__tag--you" aria-hidden="true" style={{ left: `${you[0]}%`, top: `${you[1]}%` }}>
            {t('You')} · {score}
            <span className="zs-hero__of">/75</span>
          </span>
        )}
        {target && (
          <span className="zs-hero__tag zs-hero__tag--goal" aria-hidden="true" style={{ left: `${target[0]}%`, top: `${target[1]}%`, '--lv': LEVEL_COLOURS[goal] }}>
            {t('Goal')} {goal}
          </span>
        )}
      </div>
      {/* Phones: one row of levels under the picture. */}
      <div className="zs-hero__row" aria-hidden="true">
        {LEVEL_IDS.map((id) => (
          <span key={id} className={id === level ? 'is-you' : id === goal ? 'is-goal' : ''}>
            {id}
            {id === level && ` · ${t('you')}`}
            {id === goal && ` · ${t('goal')}`}
          </span>
        ))}
      </div>
    </div>
  );
}
