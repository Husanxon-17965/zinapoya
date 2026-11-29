// The linker ladder tab: C1 at the top, B1 at the bottom. Tap a linker to hear it.
import { useT } from '../../../i18n/index.js';
import { speak } from '../../../shared/lib/speech.js';
import { useUz } from '../components/useUz.jsx';
import { LINKER_LADDER, LINKER_JOBS } from './data.js';
import { Badge } from './bits.jsx';

export default function LinkerLadder() {
  const t = useT();
  const [uz] = useUz();
  return (
    <div className="ww-ladder">
      {[...LINKER_LADDER].reverse().map((step, n) => (
        <section key={step.level} className={`card ww-rung ww-rung--${step.level.toLowerCase()}`} style={{ '--rung': LINKER_LADDER.length - 1 - n }}>
          <h3>
            <Badge kind="level" value={step.level} /> {uz ? step.uz : t(step.note)}
          </h3>
          <div className="ww-linkers">
            {step.items.map(([w, job]) => (
              <button key={w} type="button" className="ww-linker" onClick={() => speak(w)} title={t('Listen')}>
                <strong>{w}</strong>
                <small>{uz ? LINKER_JOBS[job].uz : t(LINKER_JOBS[job].label)}</small>
              </button>
            ))}
          </div>
        </section>
      ))}
      <p className="muted small ww-ladder__foot">🪜 {t('Climb one step at a time: use the B2 linkers well before you try C1.')}</p>
    </div>
  );
}
