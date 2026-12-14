import { LEVEL_COLOURS } from '../lib/levels.js';

/** A CEFR level in its own colour, with dark ink (readable in both modes: spec 10). */
export default function LevelChip({ level, children, className = '' }) {
  return (
    <span className={`zs-level ${className}`} style={{ '--lv': LEVEL_COLOURS[level] || LEVEL_COLOURS.B1 }}>
      {level}
      {children}
    </span>
  );
}
