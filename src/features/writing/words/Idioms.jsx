// Idioms tab: grouped by topic, each with meaning, Uzbek, example. Tap to expand.
import { useState } from 'react';
import { useT } from '../../../i18n/index.js';
import { speak } from '../../../shared/lib/speech.js';
import { sfx } from '../../../shared/lib/sound.js';
import { useUz } from '../components/useUz.jsx';
import { IDIOMS, IDIOM_TOPICS } from './idioms.js';
import { Badge } from './bits.jsx';

export default function Idioms() {
  const t = useT();
  const [uz] = useUz();
  const [topic, setTopic] = useState('all');
  const list = topic === 'all' ? IDIOMS : IDIOMS.filter((i) => i.topic === topic);
  const [open, setOpen] = useState(null);

  return (
    <div className="id">
      <div className="card id-intro">
        <strong>{t('{n} idioms', { n: IDIOMS.length })}</strong>
        <p className="muted small">{t('Common idioms you can use in emails and opinion posts. One or two per text is enough — more sounds forced.')}</p>
      </div>

      <div className="ww-chips" role="group" aria-label={t('Topic')}>
        <button type="button" className={topic === 'all' ? 'is-on' : ''} aria-pressed={topic === 'all'} onClick={() => (sfx('click'), setTopic('all'))}>
          {t('All')} <small>{IDIOMS.length}</small>
        </button>
        {IDIOM_TOPICS.map((tp) => {
          const n = IDIOMS.filter((i) => i.topic === tp.id).length;
          return (
            <button key={tp.id} type="button" className={topic === tp.id ? 'is-on' : ''} aria-pressed={topic === tp.id} onClick={() => (sfx('click'), setTopic(tp.id))}>
              <span aria-hidden="true">{tp.emoji}</span> {uz ? tp.uz : t(tp.label)} <small>{n}</small>
            </button>
          );
        })}
      </div>

      {IDIOM_TOPICS.filter((tp) => topic === 'all' || topic === tp.id).map((tp) => {
        const items = list.filter((i) => i.topic === tp.id);
        if (!items.length) return null;
        return (
          <section key={tp.id} className="id-group">
            <h3 className="id-group__head">
              <span aria-hidden="true">{tp.emoji}</span> {uz ? tp.uz : t(tp.label)}
            </h3>
            <div className="id-cards">
              {items.map((i) => {
                const isOpen = open === i.idiom;
                return (
                  <article key={i.idiom} className={`card id-card ${isOpen ? 'is-open' : ''}`}>
                    <button type="button" className="id-card__head" onClick={() => { sfx('click'); setOpen(isOpen ? null : i.idiom); }}>
                      <strong className="id-card__idiom">{i.idiom}</strong>
                      <span className="id-card__tags">
                        <Badge kind="level" value={i.level} />
                        <Badge kind="register" value={i.register} />
                      </span>
                      <span className="id-card__arrow" aria-hidden="true">{isOpen ? '▲' : '▼'}</span>
                    </button>
                    {isOpen && (
                      <div className="id-card__body">
                        <p className="id-card__meaning">{uz ? i.uz : i.meaning}</p>
                        <p className="id-card__example">
                          <button type="button" className="icon-btn" title={t('Listen')} aria-label={t('Listen')} onClick={() => speak(i.example)}>
                            🔊
                          </button>
                          &ldquo;{i.example}&rdquo;
                        </p>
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
