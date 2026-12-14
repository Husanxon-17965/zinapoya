// TimerRing, Waveform and ScoreRing (spec section 6). CSS-only movement (voice.css).
import { useT } from '../../../i18n/index.js';
import { levelForScore } from '../lib/levels.js';
import './voice.css';

export const mmss = (s) => {
  // Round up first, then split: 119.6 s is 2:00, not 1:00.
  const v = Math.max(0, Math.ceil(s));
  return `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`;
};

/** Big ring: amber while getting ready, coral while speaking. Fills as time passes. */
export function TimerRing({ phase, left, total }) {
  const t = useT();
  const done = total > 0 ? Math.min(100, Math.max(0, ((total - left) / total) * 100)) : 0;
  return (
    <div className={`zs-timer is-${phase}`} style={{ '--done': `${done}%` }} role="timer" aria-live="off">
      <div className="zs-timer__inner">
        <span className="zs-timer__time">{mmss(left)}</span>
        <span className="zs-timer__label">{phase === 'prep' ? t('to get ready') : t('left to speak')}</span>
      </div>
    </div>
  );
}

/**
 * Sound bars. `levels` = recent loudness values 0..1 (newest last). `bars` = how many to draw;
 * the ones not filled yet stay grey. `small` = the short one in an answer player.
 */
export function Waveform({ levels = [], bars = 44, small = false, tone = 'voice' }) {
  const shown = levels.slice(-bars);
  const max = small ? 26 : 52;
  return (
    <div className={`zs-wave ${small ? 'zs-wave--small' : ''}`} aria-hidden="true">
      {Array.from({ length: bars }, (_, i) => {
        const v = shown[i];
        const on = v != null;
        return <span key={i} className={on ? `is-on is-${tone}` : ''} style={{ height: `${on ? Math.max(6, Math.round(6 + v * (max - 6))) : 6}px` }} />;
      })}
    </div>
  );
}

/** Score out of 75 with its level, as a ring. */
export function ScoreRing({ score, size = 'm' }) {
  const t = useT();
  const pct = Math.round((Math.max(0, Math.min(75, score)) / 75) * 100);
  const level = levelForScore(score);
  return (
    <div className={`zs-score zs-score--${size}`} style={{ '--pct': `${pct}%` }} role="img" aria-label={t('Score {n} of 75, level {level}', { n: score, level })}>
      <div className="zs-score__inner">
        <strong>{score}</strong>
        {size !== 's' && <small>{t('of 75 · {level}', { level })}</small>}
      </div>
    </div>
  );
}
