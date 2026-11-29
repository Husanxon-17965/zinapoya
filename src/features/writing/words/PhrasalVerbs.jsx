// Phrasal verbs tab: grouped by level, each with meaning, Uzbek, example, common mistake and separable tag.
import { useState } from 'react';
import { useT } from '../../../i18n/index.js';
import { speak } from '../../../shared/lib/speech.js';
import { sfx } from '../../../shared/lib/sound.js';
import { useUz } from '../components/useUz.jsx';
import { PHRASAL_VERBS, PV_LEVELS } from './phrasalVerbs.js';
import { Badge } from './bits.jsx';

export default function PhrasalVerbs() {
  const t = useT();
  const [uz] = useUz();
  const [level, setLevel] = useState('all');
  const list = level === 'all' ? PHRASAL_VERBS : PHRASAL_VERBS.filter((p) => p.level === level);
  const [open, setOpen] = useState(null);

  return (
    <div className="pv">
      <div className="card pv-intro">
        <strong>{t('{n} phrasal verbs', { n: PHRASAL_VERBS.length })}</strong>
        <p className="muted small">{t('The ones that actually come up in emails and posts. Each has a common mistake students make.')}</p>
      </div>

      <div className="ww-chips" role="group" aria-label={t('Level')}>
        <button type="button" className={level === 'all' ? 'is-on' : ''} aria-pressed={level === 'all'} onClick={() => (sfx('click'), setLevel('all'))}>
          {t('All')} <small>{PHRASAL_VERBS.length}</small>
        </button>
        {PV_LEVELS.map((l) => {
          const n = PHRASAL_VERBS.filter((p) => p.level === l.level).length;
          return (
            <button key={l.level} type="button" className={level === l.level ? 'is-on' : ''} aria-pressed={level === l.level} onClick={() => (sfx('click'), setLevel(l.level))}>
              {l.level} <small>{n}</small>
            </button>
          );
        })}
      </div>

      {PV_LEVELS.filter((l) => level === 'all' || level === l.level).map((l) => {
        const items = list.filter((p) => p.level === l.level);
        if (!items.length) return null;
        return (
          <section key={l.level} className="pv-group">
            <h3 className="pv-group__head">
              <Badge kind="level" value={l.level} /> <span className="muted small">{uz ? l.uz : t(l.note)}</span>
            </h3>
            <div className="pv-cards">
              {items.map((p) => {
                const isOpen = open === p.verb;
                return (
                  <article key={p.verb} className={`card pv-card ${isOpen ? 'is-open' : ''}`}>
                    <button type="button" className="pv-card__head" onClick={() => { sfx('click'); setOpen(isOpen ? null : p.verb); }}>
                      <strong className="pv-card__verb">{p.verb}</strong>
                      <span className="pv-card__tags">
                        {p.separable && <span className="pv-sep" title={t('Separable: you can put the object in the middle')}>{t('sep')}</span>}
                        <Badge kind="register" value={p.register} />
                      </span>
                      <span className="pv-card__arrow" aria-hidden="true">{isOpen ? '▲' : '▼'}</span>
                    </button>
                    {isOpen && (
                      <div className="pv-card__body">
                        <p className="pv-card__meaning">{uz ? p.uz : p.meaning}</p>
                        <p className="pv-card__example">
                          <button type="button" className="icon-btn" title={t('Listen')} aria-label={t('Listen')} onClick={() => speak(p.example)}>
                            🔊
                          </button>
                          &ldquo;{p.example}&rdquo;
                        </p>
                        <div className="st-mistake">
                          <p><span aria-hidden="true">❌</span> <s>{p.mistake.wrong}</s></p>
                          <p><span aria-hidden="true">✅</span> {p.mistake.right}</p>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
