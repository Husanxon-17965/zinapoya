// Speaking buttons, chips, tags and pills (guide 8.1, 8.2). Built only from tokens.css.
import { Link } from 'react-router-dom';
import SpIcon from './Icon.jsx';
import { useT } from '../../../i18n/index.js';
import './controls.css';

/**
 * Button. kind: primary (green, the one main action) · secondary (outline) ·
 * voice (coral: only record / play / "say it") · ghost (text only).
 * size: m | l. icon + iconSide add a line icon. `to` makes it a link inside the site, `href` an outside link.
 */
export function Button({ kind = 'primary', size = 'm', icon, iconSide = 'left', to, href, className = '', children, ...rest }) {
  const cls = `sp-btn sp-btn--${kind} sp-btn--${size} ${className}`;
  const ico = icon && <SpIcon name={icon} size={size === 'l' ? 20 : 18} />;
  const inner = (
    <>
      {iconSide === 'left' && ico}
      {children && <span>{children}</span>}
      {iconSide === 'right' && ico}
    </>
  );
  if (to) {
    return (
      <Link to={to} className={cls} {...rest}>
        {inner}
      </Link>
    );
  }
  if (href) {
    return (
      <a href={href} className={cls} {...rest}>
        {inner}
      </a>
    );
  }
  return (
    <button type="button" className={cls} {...rest}>
      {inner}
    </button>
  );
}

/** Square (or round) button with only an icon. `label` is required: it is what screen readers say. */
export function IconButton({ icon, label, kind = 'soft', size = 40, round = false, className = '', to, ...rest }) {
  const cls = `sp-ibtn sp-ibtn--${kind} ${round ? 'is-round' : ''} ${className}`;
  const style = { '--s': `${size}px` };
  const ico = <SpIcon name={icon} size={Math.round(size * 0.45)} />;
  if (to) {
    return (
      <Link to={to} className={cls} style={style} aria-label={label} title={label} {...rest}>
        {ico}
      </Link>
    );
  }
  return (
    <button type="button" className={cls} style={style} aria-label={label} title={label} {...rest}>
      {ico}
    </button>
  );
}

/** Filter chip: default = outline, selected = green tint + green border. */
export function Chip({ selected = false, icon, className = '', children, ...rest }) {
  return (
    <button type="button" className={`sp-chip ${selected ? 'is-on' : ''} ${className}`} aria-pressed={selected} {...rest}>
      {icon && <SpIcon name={icon} size={15} />}
      {children}
    </button>
  );
}

// Part keys as used in the data ("1.1", "1.2", "2", "3") → token suffix.
const PART_KEY = { '1.1': '11', '1.2': '12', '2': '2', '3': '3' };
export const partVar = (part) => PART_KEY[String(part)] || '11';

/** "Part 1.1" tag in that part's colour (tint behind, readable text colour in front). */
export function PartTag({ part, label, className = '' }) {
  const t = useT();
  const k = partVar(part);
  return (
    <span className={`sp-tag ${className}`} style={{ '--tag-bg': `color-mix(in srgb, var(--sp-part-${k}) 16%, transparent)`, '--tag-fg': `var(--sp-part-${k}-text)` }}>
      {label || t(`Part ${part}`)}
    </span>
  );
}

/** Level tag: B1 / B2 / C1 in amber; `now` = the learner's current level, in green. */
export function LevelTag({ level, now = false, className = '' }) {
  return <span className={`sp-tag sp-tag--level ${now ? 'is-now' : ''} ${className}`}>{level}</span>;
}

/** Small fact pill: "47 words", "136 words / min", "2 fillers". tone: neutral | green | coral | amber | rose */
export function StatPill({ tone = 'neutral', icon, children, className = '' }) {
  return (
    <span className={`sp-pill sp-pill--${tone} ${className}`}>
      {icon && <SpIcon name={icon} size={14} />}
      {children}
    </span>
  );
}
