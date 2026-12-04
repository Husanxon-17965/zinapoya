// Speaking voice parts (guide 8.5): sound wave, audio player, mic orb, amber prep bar.
// Coral = voice. Everything moving stops for "reduce motion" (tokens.css).
import { useEffect, useMemo, useRef, useState } from 'react';
import { useT } from '../../../i18n/index.js';
import SpIcon from './Icon.jsx';
import { Button } from './controls.jsx';
import './voice.css';

// Same bars every time for the same seed (a recording looks the same on every visit).
function barHeights(count, seed = 7) {
  let x = seed * 9301 + 49297;
  const rnd = () => {
    x = (x * 9301 + 49297) % 233280;
    return x / 233280;
  };
  return Array.from({ length: count }, (_, i) => {
    // A speech-like shape: louder bursts with quiet gaps between words.
    const burst = Math.sin(i / 3.1 + seed) * 0.5 + 0.5;
    return Math.round(6 + (rnd() * 0.55 + burst * 0.45) * 44);
  });
}
const fmt = (s) => {
  const v = Math.max(0, Math.round(s || 0));
  return `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`;
};

/**
 * Sound wave. variant: 'live' (bars jump while recording) · 'played' (coral up to `progress`, faint after)
 * · 'small' (inside chat bubbles). `levels`: real loudness values 0–1, newest last (replaces the drawn shape).
 * `level`: current mic loudness 0–1, makes the live wave bigger or smaller.
 */
export function Waveform({ variant = 'live', bars = 56, seed = 7, progress = 0, levels, level, className = '' }) {
  const heights = useMemo(
    () => (levels?.length ? levels.slice(-bars).map((v) => Math.round(6 + Math.min(1, v) * 44)) : barHeights(bars, seed)),
    [levels, bars, seed],
  );
  const played = Math.round(progress * heights.length);
  return (
    <div
      className={`sp-wave sp-wave--${variant} ${className}`}
      style={level != null ? { '--amp': (0.35 + Math.min(1, level) * 0.75).toFixed(2) } : undefined}
      aria-hidden="true"
    >
      {heights.map((h, i) => (
        <span
          key={i}
          className={`sp-wave__bar ${variant === 'played' && i < played ? 'is-played' : ''} c${i % 3}`}
          style={{ '--h': `${h}px`, '--d': `${((i * 137) % 900) / 1000}s`, '--t': `${0.9 + ((i * 53) % 20) / 100}s` }}
        />
      ))}
    </div>
  );
}

/** Play button + wave + "0:34 / 1:58". Click or use the arrow keys on the wave to jump. */
export function AudioPlayer({ src, duration: knownDuration = 0, seed = 3, bars = 60, label, className = '', playerRef }) {
  const t = useT();
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(knownDuration);

  useEffect(() => {
    const a = audioRef.current;
    // Lets a page start this player itself (e.g. "Play both, one after another").
    if (playerRef) playerRef.current = a;
    if (!a) return undefined;
    const onTime = () => setTime(a.currentTime);
    const onMeta = () => Number.isFinite(a.duration) && setDuration(a.duration);
    const onEnd = () => setPlaying(false);
    const onPlay = () => setPlaying(true);
    const events = [['timeupdate', onTime], ['loadedmetadata', onMeta], ['ended', onEnd], ['pause', onEnd], ['play', onPlay]];
    events.forEach(([e, f]) => a.addEventListener(e, f));
    return () => events.forEach(([e, f]) => a.removeEventListener(e, f));
  }, [src]);

  const toggle = () => {
    const a = audioRef.current;
    if (!a || !src) return;
    if (a.paused) a.play().catch(() => {});
    else a.pause();
  };
  const seek = (frac) => {
    const a = audioRef.current;
    if (!a || !duration) return;
    a.currentTime = Math.max(0, Math.min(1, frac)) * duration;
    setTime(a.currentTime);
  };
  const progress = duration ? time / duration : 0;

  return (
    <div className={`sp-player ${className}`}>
      {src && <audio ref={audioRef} src={src} preload="metadata" />}
      <button type="button" className="sp-player__play" onClick={toggle} disabled={!src} aria-label={playing ? t('Pause') : t('Play recording')}>
        <SpIcon name={playing ? 'pause' : 'play'} size={16} />
      </button>
      <div
        className="sp-player__wave"
        role="slider"
        tabIndex={src ? 0 : -1}
        aria-label={label || t('Your recording')}
        aria-valuemin={0}
        aria-valuemax={Math.round(duration)}
        aria-valuenow={Math.round(time)}
        aria-valuetext={`${fmt(time)} / ${fmt(duration)}`}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          seek((e.clientX - r.left) / r.width);
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') seek(progress + 5 / (duration || 1));
          if (e.key === 'ArrowLeft') seek(progress - 5 / (duration || 1));
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            toggle();
          }
        }}
      >
        <Waveform variant="played" progress={progress} seed={seed} bars={bars} />
      </div>
      <span className="sp-player__time sp-num">
        {fmt(time)} / {fmt(duration)}
      </span>
    </div>
  );
}

/** Coral mic circle with a glow; `active` adds the 3 growing rings (listening / recording). */
export function MicOrb({ active = true, size = 150, level, className = '' }) {
  return (
    <div
      className={`sp-orb ${active ? 'is-active' : ''} ${className}`}
      style={{ '--size': `${size}px`, '--lvl': level != null ? (1 + Math.min(1, level) * 0.12).toFixed(3) : 1 }}
      aria-hidden="true"
    >
      <span className="sp-orb__ring" />
      <span className="sp-orb__ring" />
      <span className="sp-orb__ring" />
      <span className="sp-orb__core">
        <SpIcon name="mic" size={Math.round(size * 0.3)} />
      </span>
    </div>
  );
}

/**
 * Amber "get ready" bar: thinking time left, with a light sliding across.
 * `onStart` shows "Start speaking now" (start early).
 */
export function PrepBar({ left, total, onStart, className = '' }) {
  const t = useT();
  const frac = total ? Math.max(0, Math.min(1, left / total)) : 0;
  return (
    <div className={`sp-prep ${className}`} role="timer" aria-live="off" aria-label={t('Thinking time left: {time}', { time: fmt(left) })}>
      <div className="sp-prep__bar">
        <span className="sp-prep__fill" style={{ width: `${frac * 100}%` }} />
        <span className="sp-prep__shine" />
      </div>
      <div className="sp-prep__row">
        <span className="sp-prep__time">
          <SpIcon name="clock" size={18} />
          <span className="sp-num">{fmt(left)}</span>
        </span>
        {onStart && (
          <Button kind="voice" icon="mic" onClick={onStart}>
            {t('Start speaking now')}
          </Button>
        )}
      </div>
    </div>
  );
}
