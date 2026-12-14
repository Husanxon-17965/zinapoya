// The end card of the classic games in their new look: stars, points, the personal best ("New record!"),
// +5 XP for 2+ stars (spec 4.5 "win a game"). The score is saved once, under the game's old name, so the
// student's old bests and League points carry on (features/games/data/catalogue.js ids).
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useT } from '../../../i18n/index.js';
import { useApp } from '../../../app/state.jsx';
import { sfx } from '../../../shared/lib/sound.js';
import { update } from '../lib/store.js';
import { ZS_PATHS } from '../routes.js';
import './classic.css';

export default function ClassicEnd({ game, score, stars, title, detail, onAgain, againLabel, children }) {
  const t = useT();
  const { user: account, addGameScore } = useApp();
  const [best, setBest] = useState(null);
  const saved = useRef(false);

  useEffect(() => {
    if (saved.current) return;
    saved.current = true;
    sfx(stars >= 2 ? 'win' : stars ? 'star' : 'lose');
    if (stars >= 2) update((s) => ({ ...s, user: { ...s.user, xpWeek: (s.user.xpWeek || 0) + 5 } }));
    if (account && addGameScore) addGameScore(game, score, detail).then((b) => setBest(b ?? 0));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const record = best !== null && score > best && score > 0;
  return (
    <section className="zs-card zs-cl__end">
      <div className="zs-cl__stars" aria-label={t('{n} of 3 stars', { n: stars })}>
        {[0, 1, 2].map((n) => (
          <span key={n} className={n < stars ? 'is-on' : ''} style={{ animationDelay: `${n * 0.15}s` }} aria-hidden="true">
            ★
          </span>
        ))}
      </div>
      <h1>{title}</h1>
      <div className="zs-cl__score">
        <strong>{score}</strong>
        <span>{t('points')}</span>
        {record && <span className="zs-cl__record">{t('New record!')}</span>}
        {best !== null && !record && best > 0 && <span className="zs-muted">{t('Your best: {n}', { n: best })}</span>}
        {stars >= 2 && <span className="zs-cl__xp">+5 XP</span>}
      </div>
      {!account && <p className="zs-muted">{t('Log in to keep your best scores.')}</p>}
      {children}
      <div className="zs-cl__go">
        <button type="button" className="zs-btn zs-btn--primary" onClick={onAgain}>
          {againLabel || t('Play again')}
        </button>
        <Link to={ZS_PATHS.games} className="zs-btn zs-btn--secondary">
          {t('Back to games')}
        </Link>
      </div>
    </section>
  );
}
