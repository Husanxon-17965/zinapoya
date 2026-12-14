// S18 My stair: 24 steps in 3 blocks of 8, a legend of the 8 step types, and a panel with the
// selected step (spec S18). One main button: the panel's button for the selected step.
import { useRef, useState } from 'react';
import { useT } from '../../../i18n/index.js';
import { useStair } from '../lib/store.js';
import { LEGEND_ORDER, STEP_TYPES, allSteps, blockStatus } from '../lib/stair.js';
import LevelChip from '../ui/LevelChip.jsx';
import StepTile from '../ui/StepTile.jsx';
import StepDetailPanel from '../ui/StepDetailPanel.jsx';
import ZIcon from '../ui/Icon.jsx';
import './stair.css';

export default function Stair() {
  const t = useT();
  const { stair, summary } = useStair();
  const steps = allSteps(stair);
  // The current step is selected at first; the last one when the stair is finished.
  const [selectedId, setSelectedId] = useState(() => (summary.current || steps[steps.length - 1]).id);
  const selected = steps.find((s) => s.id === selectedId) || steps[0];
  const panelRef = useRef(null);

  function pick(step) {
    setSelectedId(step.id);
    // Phones and tablets show the panel under the blocks: bring it into view.
    if (window.matchMedia('(max-width: 1100px)').matches) {
      requestAnimationFrame(() => panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    }
  }

  return (
    <div className="zs-page zs-stair">
      <header className="zs-stair__head">
        <div>
          <div className="zs-stair__levels">
            <LevelChip level={stair.from} />
            <span className="zs-muted" aria-hidden="true">
              →
            </span>
            <LevelChip level={stair.to} />
          </div>
          <h1 className="zs-title">{t('Your stair: {n} steps to {level}', { n: summary.total, level: stair.to })}</h1>
          <p className="zs-muted zs-stair__intro">
            {t('Every step is a different kind of practice. Pass all {n}, then the stair test lifts you to {level}.', { n: summary.total, level: stair.to })}
          </p>
        </div>
        <div className="zs-stair__stats">
          <div className="zs-stat zs-card">
            <span className="zs-muted">{t('Passed')}</span>
            <strong>
              {summary.passed} / {summary.total}
            </strong>
          </div>
          <div className="zs-stat zs-card">
            <span className="zs-muted">{t('Stars')}</span>
            <strong className="zs-stat__stars">
              ★ {summary.stars} / {summary.maxStars}
            </strong>
          </div>
        </div>
      </header>

      <div className="zs-stair__layout">
        <section className="zs-stair__blocks" aria-label={t('Steps')}>
          {stair.blocks.map((b, bi) => {
            const st = blockStatus(b, bi);
            return (
              <div key={b.id} className="zs-block zs-card">
                <div className="zs-block__head">
                  <h2 className="zs-block__title">{t(b.title)}</h2>
                  <span className="zs-muted zs-block__sub">{t(b.partFocus)}</span>
                  <span className={`zs-block__state is-${st.kind}`}>{t(st.label, { n: st.n })}</span>
                </div>
                <div className="zs-block__tiles">
                  {b.steps.map((s, i) => (
                    <StepTile key={s.id} step={s} index={i} selected={s.id === selected.id} onPick={pick} />
                  ))}
                </div>
              </div>
            );
          })}

          <ul className="zs-legend" aria-label={t('Step types')}>
            {LEGEND_ORDER.map((k) => (
              <li key={k}>
                <span className="zs-legend__sw" style={{ background: STEP_TYPES[k].colour }}>
                  <ZIcon name={STEP_TYPES[k].icon} size={12} stroke={2.4} />
                </span>
                {t(STEP_TYPES[k].name)}
              </li>
            ))}
          </ul>
        </section>

        <StepDetailPanel ref={panelRef} step={selected} stair={stair} />
      </div>
    </div>
  );
}
