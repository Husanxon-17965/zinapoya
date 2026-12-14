// Step type `game` (spec 4.2): the block's game, played as a step. This intro opens the game with ?step=N;
// the game's end screen saves the step (ui/StepGameEnd.jsx).
import { Link } from 'react-router-dom';
import { useT } from '../../../../../i18n/index.js';
import { gameFor } from '../../../lib/stepTypes.js';
import { ZS_PATHS } from '../../../routes.js';
import ZIcon from '../../../ui/Icon.jsx';
import { StepIntro } from './shared.jsx';

export default function GameStep({ step }) {
  const t = useT();
  const g = gameFor(step.block);
  return (
    <StepIntro
      step={step}
      title={t(g.title)}
      lines={[t('Target: {x}.', { x: t(g.target) }), t('Only full sentences count, like in the exam.'), t('Reach the target and the step is passed. Play as often as you like.')]}
      action={
        <Link to={`${ZS_PATHS.games}/${g.id}?step=${step.n}`} className="zs-btn zs-btn--primary zs-btn--block">
          <ZIcon name="play" size={16} />
          {t('Play {g}', { g: t(g.title) })}
        </Link>
      }
    />
  );
}
