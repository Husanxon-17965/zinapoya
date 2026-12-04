// 11 · Games: today's goal, the game of the day (Idea wheel) and every speaking game.
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../../app/state.jsx';
import { useT } from '../../../i18n/index.js';
import { sfx } from '../../../shared/lib/sound.js';
import { Button } from '../../speaking/ui/controls.jsx';
import SpIcon from '../../speaking/ui/Icon.jsx';
import { GameBadge } from '../components/GameShell.jsx';
import { DAILY_GAMES, GAMES } from '../data/catalogue.js';
import '../games.css';
import { useIdeaWheel, Wheel, WordChips } from './IdeaWheel.jsx';

const label = (topic) => (topic.id === 'environment' ? 'Nature' : topic.title.split(/ & |, /)[0]);
const isToday = (d) => new Date(d).toDateString() === new Date().toDateString();

export default function Games() {
  const t = useT();
  const navigate = useNavigate();
  const { gameScores } = useApp();
  const wheel = useIdeaWheel();
  const today = gameScores.filter((g) => g.created_at && isToday(g.created_at)).length;
  const goalLeft = Math.max(0, DAILY_GAMES - today);

  function bestOf(game) {
    const mine = gameScores.filter((g) => g.game === game.id);
    if (!mine.length) return null;
    const top = mine.reduce((a, b) => ((b.score || 0) > (a.score || 0) ? b : a));
    return game.best ? game.best(top, t) : t('{n} points', { n: top.score || 0 });
  }

  return (
    <div className="gh">
      <header className="gh__top">
        <div>
          <h1 className="sp-h1">{t('Games')}</h1>
          <p className="gm-muted">{t('Short, fun speaking games. Every game trains one exam skill.')}</p>
        </div>
        <div className="gh-goal sp-card" role="status">
          <SpIcon name="target" size={22} />
          <div>
            <b>{goalLeft ? t('Play {n} more today to reach your goal', { n: goalLeft }) : t('Daily goal reached. Well done!')}</b>
            <span className="gh-goal__bars" aria-hidden="true">
              {Array.from({ length: DAILY_GAMES }, (_, n) => (
                <i key={n} className={n < today ? 'is-on' : ''} />
              ))}
            </span>
          </div>
        </div>
      </header>

      <section className="gh-hero sp-card">
        <Wheel wheel={wheel} size={320} />
        <div className="gh-hero__body">
          <p className="gm-kicker gm-kicker--coral">{t('Game of the day · Idea wheel')}</p>
          <h2 className="sp-h2">
            {t('Your topic:')} <span className="gm-topic">{wheel.spinning ? '…' : t(label(wheel.topic))}</span>
          </h2>
          <p className="gm-muted">{t('Speak for 30 seconds and use all three words. They light up when we hear them.')}</p>
          <WordChips words={wheel.words} used={[]} big />
          <div className="gm-btns">
            <Button kind="secondary" icon="refresh" onClick={wheel.spin} disabled={wheel.spinning}>
              {t('Spin again')}
            </Button>
            <Button
              icon="mic"
              disabled={wheel.spinning}
              onClick={() => {
                sfx('click');
                navigate(`/games/wheel?topic=${wheel.topic.id}&w=${encodeURIComponent(wheel.words.join('|'))}&go=1`);
              }}
            >
              {t('Speak 30s')} · {t('up to +40 XP')}
            </Button>
          </div>
        </div>
      </section>

      <section className="gh-all">
        <div className="gh-all__head">
          <h2 className="sp-h3">{t('All games')}</h2>
          <p className="gm-muted sp-body-s">{t('Every 10 points you win = 1 XP on the leaderboard.')}</p>
        </div>
        <div className="gh-grid">
          {GAMES.filter((g) => g.id !== 'wheel').map((g) => {
            const best = bestOf(g);
            return (
              <Link key={g.id} to={g.to} className="gh-card sp-card" onClick={() => sfx('click')}>
                <div className="gh-card__top">
                  <GameBadge game={g} size={60} />
                  <span className="gh-card__trains">
                    {t('Trains:')} <b>{t(g.trains)}</b>
                  </span>
                </div>
                <h3 className="sp-h4">{t(g.name)}</h3>
                <p className="gm-muted">{t(g.text)}</p>
                <div className="gh-card__foot">
                  <span className="gh-pill">{t(g.time)}</span>
                  <span className={`gh-card__best ${best ? '' : 'is-new'}`}>{best ? `${t('Best:')} ${best}` : t('New')}</span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
