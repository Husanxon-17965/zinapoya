import { useEffect, useRef, useState } from 'react';
import Confetti from '../../../shared/components/Confetti.jsx';
import { sfx } from '../../../shared/lib/sound.js';
import { useApp } from '../../../app/state.jsx';
import { useT } from '../../../i18n/index.js';
import SpIcon from '../../speaking/ui/Icon.jsx';
import '../games.css';

/**
 * End-of-game card: stars, points, XP earned, personal best, sound and confetti.
 * The score is saved once, when the card first appears. XP = points ÷ 10 (same rule as the leaderboard).
 */
export default function GameResult({ game, score, stars, title, detail, children }) {
  const { addGameScore } = useApp();
  const [best, setBest] = useState(null);
  const [confetti, setConfetti] = useState(0);
  const saved = useRef(false);
  const t = useT();

  useEffect(() => {
    if (saved.current) return;
    saved.current = true;
    addGameScore(game, score, detail).then((b) => {
      setBest(b);
      if (stars === 3 || (score > b && score > 0)) {
        sfx('win');
        setConfetti(Date.now());
      } else sfx(stars >= 1 ? 'star' : 'lose');
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const record = best !== null && score > best && score > 0;
  return (
    <div className="gm-result sp-card">
      <Confetti fire={confetti} />
      <div className="gm-stars" aria-label={t('{n} of 3 stars', { n: stars })}>
        {[0, 1, 2].map((n) => (
          <span key={n} className={n < stars ? 'is-on' : ''} style={{ animationDelay: `${n * 0.2}s` }}>
            <SpIcon name="star" size={n === 1 ? 46 : 36} />
          </span>
        ))}
      </div>
      {title && <h2 className="sp-h3">{title}</h2>}
      <p className="gm-result__pts">
        <b className="sp-num">{t('{n} points', { n: score })}</b>
        <span className="gm-xp">+{Math.round(score / 10)} XP</span>
        {record && <span className="gm-record">{t('New record!')}</span>}
        {!record && best > 0 && <span className="gm-muted">{t('best {n}', { n: best })}</span>}
      </p>
      {children}
    </div>
  );
}
