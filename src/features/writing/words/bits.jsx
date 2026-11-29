// Small pieces shared by the writing word pages.
import { useT } from '../../../i18n/index.js';
import { sfx } from '../../../shared/lib/sound.js';

const REGISTER_LABEL = { formal: 'Formal', neutral: 'Neutral', informal: 'Informal' };

/** A level (B1/B2/C1) or register (formal/neutral/informal) tag. */
export function Badge({ kind, value }) {
  const t = useT();
  const text = kind === 'register' ? t(REGISTER_LABEL[value]) : value;
  return <span className={`ww-badge ww-badge--${kind} ww-badge--${value.toLowerCase()}`}>{text}</span>;
}

/** Save a word or phrase to the student's saved list (same list as the Speaking words). */
export function SaveStar({ text, refId, saved }) {
  const t = useT();
  const on = saved.isSaved(text);
  return (
    <button
      type="button"
      className={`icon-btn star ${on ? 'star--on' : ''}`}
      title={on ? t('Saved') : t('Save')}
      aria-label={on ? t('Saved') : t('Save')}
      aria-pressed={on}
      onClick={(e) => {
        e.stopPropagation();
        sfx(on ? 'click' : 'pop');
        saved.toggle(text, refId);
      }}
    >
      {on ? '★' : '☆'}
    </button>
  );
}
