// A block game played as a stair step (/games/<id>?step=N, spec 4.2 `game`): the game's end screen shows
// this panel instead of its own buttons. It saves the step once (reached the target → passed) and has one
// main button to the step's result (S08 passed or S19 help).
import { useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useT } from '../../../i18n/index.js';
import { finishStep } from '../lib/run.js';
import { useStair } from '../lib/store.js';
import { ZS_PATHS } from '../routes.js';
import './classic.css';

/** The game step this game was opened for (?step=N), or null when it is played as a normal game. */
export function useGameStep() {
  const [params] = useSearchParams();
  const { stair } = useStair();
  const n = Number(params.get('step')) || 0;
  if (!n) return null;
  const step = stair.blocks.flatMap((b) => b.steps).find((s) => s.n === n && s.type === 'game');
  return step && step.state !== 'locked' ? step : null;
}

export default function StepGameEnd({ step, reached, detail = {} }) {
  const t = useT();
  const navigate = useNavigate();
  const res = useRef(null);
  useEffect(() => {
    if (res.current) return;
    const [req] = step.requirements;
    res.current = finishStep(step, { hintsUsed: false, results: [{ req, got: reached ? 1 : 0, ok: reached, ...detail }] });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className={`zs-stepgame ${reached ? 'is-ok' : ''}`}>
      <span className="zs-label">{t('Step {n}', { n: step.n })}</span>
      <p>{reached ? t('Target reached: step {n} passed!', { n: step.n }) : t('Not this time: the target was not reached. Play again to pass the step.')}</p>
      <button type="button" className="zs-btn zs-btn--primary" onClick={() => navigate(`${ZS_PATHS.step(step.id)}/${reached ? 'passed' : 'help'}`, { replace: true })}>
        {reached ? t('See my step result') : t('What next?')} →
      </button>
    </div>
  );
}
