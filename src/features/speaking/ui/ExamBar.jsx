// Exam bar (guide 8.3): replaces the menus on timed test screens, so learners don't click away.
// Left: status dot + label (coral while recording, amber while getting ready).
// Middle: one progress segment per part. Right: "End test" (or the timer, in Part 3).
import { useT } from '../../../i18n/index.js';
import { Button } from './controls.jsx';
import './nav.css';

const PARTS = ['Part 1.1', 'Part 1.2', 'Part 2', 'Part 3'];

/**
 * @param mode     'recording' | 'prep'
 * @param label    the status text, e.g. "Exam mode · Recording"
 * @param part     index of the current part (0–3)
 * @param progress how far into the current part (0–1)
 * @param timer    optional text shown on the right (e.g. "1:12 / 2:00"), next to "End test"
 * @param used     indexes of the parts in this session (others look switched off); default: all
 * @param onEnd    "End test" pressed (ask before leaving: the answer so far would be lost)
 */
export default function ExamBar({ mode = 'recording', label, part = 0, progress = 0, timer, onEnd, used }) {
  const t = useT();
  return (
    <header className={`spx spx--${mode}`}>
      <div className="spx__in">
        <p className="spx__status" role="status">
          <span className="spx__dot" aria-hidden="true" />
          {label}
        </p>
        <ol className="spx__parts" aria-label={t('Test progress')}>
          {PARTS.map((p, i) => {
            const off = used && !used.includes(i);
            const fill = off ? 0 : i < part ? 1 : i === part ? Math.max(0, Math.min(1, progress)) : 0;
            const cls = i === part ? 'is-now' : off ? 'is-off' : i < part ? 'is-done' : '';
            return (
              <li key={p} className={cls} aria-current={i === part ? 'step' : undefined}>
                <span className="spx__track">
                  <span style={{ width: `${fill * 100}%` }} />
                </span>
                <small>{t(p)}</small>
              </li>
            );
          })}
        </ol>
        <div className="spx__right">
          {timer && <span className="spx__timer sp-num">{timer}</span>}
          {onEnd && (
            <Button kind="secondary" onClick={onEnd}>
              {t('End test')}
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
