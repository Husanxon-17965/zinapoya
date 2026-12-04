// The frame every speaking game sits in: back to Games, the game badge, what it trains and how to play.
import { Link } from 'react-router-dom';
import { useT } from '../../../i18n/index.js';
import SpIcon from '../../speaking/ui/Icon.jsx';
import { findGame } from '../data/catalogue.js';
import '../games.css';

export function GameBadge({ game, size = 56 }) {
  return (
    <span className={`gm-badge gm-badge--${game.shape} gm-tone--${game.tone}`} style={{ width: size, height: size }} aria-hidden="true">
      <SpIcon name={game.icon} size={Math.round(size * 0.4)} />
    </span>
  );
}

export default function GameShell({ id, how, children, wide = false }) {
  const t = useT();
  const game = findGame(id);
  return (
    <div className={`gm ${wide ? 'gm--wide' : ''}`}>
      <Link to="/games" className="gm-back">
        <SpIcon name="arrow-left" size={16} /> {t('All games')}
      </Link>
      <header className="gm-head">
        <GameBadge game={game} />
        <div>
          <p className="gm-kicker">
            {t('Trains:')} <b>{t(game.trains)}</b>
          </p>
          <h1 className="sp-h2">{t(game.name)}</h1>
          <p className="gm-muted">{how || t(game.text)}</p>
        </div>
      </header>
      {children}
    </div>
  );
}
