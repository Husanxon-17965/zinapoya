// S15 Games: "Play a real moment. You win by speaking." The featured game (Penalty Shootout), the new
// real-moment games (built one at a time; the rest say "coming soon"), and the best classic games.
import { Link } from 'react-router-dom';
import { useT } from '../../../../i18n/index.js';
import { useApp } from '../../../../app/state.jsx';
import { GAMES } from '../../../games/data/catalogue.js';
import { CLASSIC_IDS, CLASSIC_NEW, FEATURED, NEW_GAMES } from '../../data/games.js';
import { ZS_PATHS } from '../../routes.js';
import ZIcon from '../../ui/Icon.jsx';
import { Pitch } from './PenaltyShootout.jsx';
import './penalty.css';
import './games.css';

function Scene({ scene }) {
  return (
    <svg viewBox="0 0 300 130" aria-hidden="true" className="zs-game__scene">
      <rect width="300" height="96" fill={scene.sky} />
      <rect y="96" width="300" height="34" fill={scene.ground} />
      {scene.shapes.map(([d, fill], i) => (
        <path key={i} d={d} fill={fill} />
      ))}
    </svg>
  );
}

export default function Games() {
  const t = useT();
  const { gameScores = [] } = useApp();
  const best = (id) => Math.max(-1, ...gameScores.filter((g) => g.game === id).map((g) => g.score));
  const penaltyBest = best('penalty');
  const classics = CLASSIC_IDS.map((id) => GAMES.find((g) => g.id === id)).filter(Boolean);

  return (
    <div className="zs-page zs-games">
      <header>
        <h1 className="zs-title">{t('Games')}</h1>
        <p className="zs-muted zs-games__line">{t('Play a real moment. You win by speaking.')}</p>
      </header>

      <section className="zs-card zs-games__featured">
        <div className="zs-games__art">
          <Pitch aim={null} shot={null} canAim={false} />
        </div>
        <div className="zs-games__ftext">
          <span className="zs-label">{t('Game of the day · Part 1.1')}</span>
          <h2>{t(FEATURED.name)}</h2>
          <p className="zs-soft">{t(FEATURED.how)}</p>
          {penaltyBest >= 0 && <p className="zs-games__best">{t('Your best: {n} goals of 5', { n: penaltyBest })}</p>}
          <div className="zs-games__go">
            <Link to={`${ZS_PATHS.games}/${FEATURED.to}`} className="zs-btn zs-btn--primary">
              <ZIcon name="play" size={16} />
              {t('Practise vs bot')}
            </Link>
            <span className="zs-btn zs-btn--secondary is-off" aria-disabled="true">
              {t('Play live · soon')}
            </span>
          </div>
        </div>
      </section>

      <section aria-label={t('New games')}>
        <h2 className="zs-games__h">{t('Real moments')}</h2>
        <div className="zs-games__grid">
          {NEW_GAMES.map((g) => (
            <article key={g.id} className={`zs-card zs-game ${g.to ? '' : 'is-soon'}`}>
              <Scene scene={g.scene} />
              <div className="zs-game__body">
                <span className="zs-game__trains">{t(g.trains)}</span>
                <h3>{t(g.name)}</h3>
                <p className="zs-muted">{t(g.how)}</p>
                <div className="zs-game__foot">
                  <span>
                    {t(g.players)} · {t(g.time)}
                  </span>
                  {g.to ? (
                    <Link to={`${ZS_PATHS.games}/${g.to}`}>{t('Play')} →</Link>
                  ) : (
                    <span className="zs-game__soon">{t('Coming soon')}</span>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section aria-label={t('Classic games')}>
        <h2 className="zs-games__h">{t('Classic games')}</h2>
        <p className="zs-muted zs-games__sub">{t('Favourites from before, getting a new look one by one. Your best scores carry on.')}</p>
        <div className="zs-games__classics">
          {classics.map((g) => {
            const b = gameScores.filter((x) => x.game === g.id).sort((x, y) => y.score - x.score)[0];
            return (
              <Link key={g.id} to={CLASSIC_NEW.has(g.id) ? `${ZS_PATHS.games}/${g.id}` : g.to} className={`zs-card zs-classic ${CLASSIC_NEW.has(g.id) ? 'is-new' : ''}`}>
                <span className="zs-classic__trains">
                  {t(g.trains)}
                  {CLASSIC_NEW.has(g.id) && <span className="zs-classic__badge">{t('New look')}</span>}
                </span>
                <b>{t(g.name)}</b>
                <span className="zs-muted">{t(g.text)}</span>
                <span className="zs-classic__foot">
                  {t(g.time)}
                  {b && g.best ? ` · ${t('Best')} ${g.best(b, t)}` : ''}
                  <ZIcon name="chevron-right" size={14} />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <p className="zs-muted zs-games__foot">{t('Every game is drawn with light shapes, not video, so it loads fast on a slow connection.')}</p>
    </div>
  );
}
