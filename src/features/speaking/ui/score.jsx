// Speaking timers and scores (guide 8.5): timer ring, score ring, skill bars, level scale.
import { useEffect, useState } from 'react';
import { useT } from '../../../i18n/index.js';
import { LEVELS, SCORE_MAX, levelFor } from '../lib/scale.js';
import './score.css';

// Becomes true one frame after the first paint, so rings and bars can grow in from zero.
function useGrown() {
  const [grown, setGrown] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setGrown(true)));
    return () => cancelAnimationFrame(id);
  }, []);
  return grown;
}

function Ring({ size, stroke, frac, className = '', children }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className={`sp-ring ${className}`} style={{ '--size': `${size}px` }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle className="sp-ring__track" cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} fill="none" />
        <circle
          className="sp-ring__arc"
          cx={size / 2}
          cy={size / 2}
          r={r}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - Math.max(0, Math.min(1, frac)))}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="sp-ring__inner">{children}</div>
    </div>
  );
}

const clock = (s) => (s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : String(s));

/**
 * Countdown ring. The arc fills as time passes; the number shows the seconds left.
 * mode: 'recording' (coral) | 'prep' (amber). Screen readers hear the time only when asked (role=timer).
 */
export function TimerRing({ left, total, mode = 'recording', size = 230, label }) {
  const t = useT();
  const s = Math.max(0, Math.ceil(left));
  return (
    <div role="timer" aria-label={t('{time} seconds left', { time: s })}>
      <Ring size={size} stroke={Math.round(size * 0.055)} frac={total ? 1 - left / total : 0} className={`sp-ring--${mode} ${s <= 5 && mode === 'recording' ? 'is-ending' : ''}`}>
        <span className="sp-ring__num sp-num">{clock(s)}</span>
        <span className="sp-ring__label">{label ?? (s >= 60 ? t('left') : t('seconds left'))}</span>
      </Ring>
    </div>
  );
}

/** Green score ring that pops in and fills when the result opens. */
export function ScoreRing({ value, max = SCORE_MAX, size = 230, label }) {
  const t = useT();
  const grown = useGrown();
  return (
    <div className={`sp-score ${grown ? 'is-in' : ''}`} role="img" aria-label={t('{score} out of {max}', { score: value, max })}>
      <Ring size={size} stroke={Math.round(size * 0.06)} frac={grown ? value / max : 0} className="sp-ring--score">
        <span className="sp-ring__num sp-num" style={{ fontSize: Math.round(size * 0.28) }}>
          {value}
        </span>
        <span className="sp-ring__label">{label ?? t('out of {max}', { max })}</span>
      </Ring>
    </div>
  );
}

/** One skill: label + score on top, a bar under it that grows from the left. */
export function CriteriaBar({ label, score, max = 10, tone = 'green', note }) {
  const grown = useGrown();
  const frac = Math.max(0, Math.min(1, score / max));
  return (
    <div className={`sp-crit sp-crit--${tone}`}>
      <div className="sp-crit__top">
        <span className="sp-crit__label">{label}</span>
        <span className="sp-crit__score sp-num">{Number.isInteger(score) ? score : score.toFixed(1)}</span>
      </div>
      <div className="sp-crit__track" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={score}>
        <span style={{ width: `${(grown ? frac : 0) * 100}%` }} />
      </div>
      {note && <p className="sp-crit__note">{note}</p>}
    </div>
  );
}

/** Below B1 / B1 / B2 / C1 on the 0–75 scale, with a white marker at the learner's score. */
export function LevelScale({ score }) {
  const t = useT();
  const now = levelFor(score);
  const pos = (Math.max(0, Math.min(SCORE_MAX, score)) / SCORE_MAX) * 100;
  return (
    <div className="sp-levels" role="img" aria-label={t('Your level: {level}', { level: now === 'below' ? t('Below B1') : now })}>
      <div className="sp-levels__bar">
        {LEVELS.map((l) => (
          <span
            key={l.id}
            className={`sp-levels__seg ${l.id === now ? 'is-now' : ''}`}
            style={{ flexGrow: l.to - l.from + 1 }}
          />
        ))}
        <span className="sp-levels__marker" style={{ left: `${pos}%` }} />
      </div>
      <div className="sp-levels__labels">
        {LEVELS.map((l) => (
          <span key={l.id} className={l.id === now ? 'is-now' : ''} style={{ flexGrow: l.to - l.from + 1 }}>
            {l.id === 'below' ? t('Below B1') : l.label}
          </span>
        ))}
      </div>
    </div>
  );
}
