// The phrase bank tab: an email map + Part 2 post map to jump between jobs, a Formal / Informal switch,
// and every phrase opens to an example sentence (listen, save).
import { useState } from 'react';
import { useT } from '../../../i18n/index.js';
import { speak } from '../../../shared/lib/speech.js';
import { sfx } from '../../../shared/lib/sound.js';
import { useUz } from '../components/useUz.jsx';
import { PHRASE_BANK, SECTIONS, phraseCore } from './phrases.js';
import { Badge, SaveStar } from './bits.jsx';

const PART_LABEL = { '1.1': 'Task 1.1', '1.2': 'Task 1.2', 2: 'Part 2', both: 'Part 1 and 2' };
const REGISTER_FILTERS = [
  ['all', '🧩', 'All'],
  ['formal', '🎩', 'Formal'],
  ['informal', '😊', 'Informal'],
];

/** The example with the phrase in bold. */
function Example({ text, phrase }) {
  const core = phraseCore(phrase);
  const i = text.toLowerCase().indexOf(core.toLowerCase());
  if (i < 0) return text;
  return (
    <>
      {text.slice(0, i)}
      <b>{text.slice(i, i + core.length)}</b>
      {text.slice(i + core.length)}
    </>
  );
}

export default function PhraseBank({ saved, user }) {
  const t = useT();
  const [uz] = useUz();
  const [register, setRegister] = useState('all');
  const [section, setSection] = useState('all');
  const [open, setOpen] = useState(null); // phrase text whose example is showing

  const fits = (x) => register === 'all' || x.register === register || x.register === 'neutral';
  const groups = PHRASE_BANK.filter((g) => section === 'all' || g.section === section)
    .map((g) => ({ ...g, items: g.items.filter(fits) }))
    .filter((g) => g.items.length);

  const pickSection = (id) => {
    sfx('click');
    setSection((s) => (s === id ? 'all' : id));
  };

  return (
    <div className="pb">
      <p className="card ww-warn">
        ⚠️ {uz
          ? 'Iboralarni g‘isht kabi ishlating, tayyor matn sifatida emas: rasmiy mezonlar yodlangan, ko‘chirilgan javobga 1-ball beradi.'
          : t('Use phrases as building blocks, not as a memorised text: the official rules give band 1 to memorised, copied answers.')}
      </p>

      {/* Where each phrase goes: an email (Part 1) and a post (Part 2) */}
      <div className="pb-maps">
        <div className="pb-map">
          <small className="pb-map__title">📧 {t('An email (Part 1)')}</small>
          <div className="pb-map__steps">
            {SECTIONS.filter((s) => s.id !== 'opinion').map((s, n) => (
              <span key={s.id} className="pb-map__wrap">
                {n > 0 && (
                  <span className="pb-map__arrow" aria-hidden="true">
                    →
                  </span>
                )}
                <button type="button" className={`pb-step ${section === s.id ? 'is-on' : ''}`} aria-pressed={section === s.id} onClick={() => pickSection(s.id)}>
                  <span aria-hidden="true">{s.emoji}</span> {uz ? s.uz : t(s.label)}
                </button>
              </span>
            ))}
          </div>
        </div>
        <div className="pb-map">
          <small className="pb-map__title">📝 {t('A post (Part 2)')}</small>
          <div className="pb-map__steps">
            <button type="button" className={`pb-step ${section === 'opinion' ? 'is-on' : ''}`} aria-pressed={section === 'opinion'} onClick={() => pickSection('opinion')}>
              <span aria-hidden="true">🗣️</span> {t('Opinion → other side → examples → conclusion')}
            </button>
          </div>
        </div>
      </div>

      <div className="pb-bar">
        <div className="ww-seg" role="group" aria-label={t('Style')}>
          {REGISTER_FILTERS.map(([k, emoji, label]) => (
            <button key={k} type="button" className={register === k ? 'is-on' : ''} aria-pressed={register === k} onClick={() => (sfx('click'), setRegister(k))}>
              <span aria-hidden="true">{emoji}</span> {t(label)}
            </button>
          ))}
        </div>
        {section !== 'all' && (
          <button type="button" className="btn btn--ghost btn--small" onClick={() => setSection('all')}>
            ✕ {t('Show all parts')}
          </button>
        )}
      </div>
      <p className="muted small pb-hint">👆 {t('Tap a phrase to see it in a sentence.')}</p>

      <div className="ww-groups">
        {groups.map((g) => (
          <section key={g.id} className={`card ww-group pb-group pb-group--${g.section}`}>
            <h3>
              <span className="pb-group__emoji" aria-hidden="true">
                {g.emoji}
              </span>{' '}
              {t(g.job)}
              <small className="ww-part">{t(PART_LABEL[g.part])}</small>
            </h3>
            <p className="ww-tip">💡 {uz ? g.uz : t(g.tip)}</p>
            <ul className="ww-phrases">
              {g.items.map((x) => {
                const on = open === x.text;
                return (
                  <li key={x.text} className={on ? 'is-open' : ''}>
                    <button type="button" className="pb-phrase" aria-expanded={on} onClick={() => (sfx('click'), setOpen(on ? null : x.text))}>
                      <span className="ww-phrase">{x.text}</span>
                      <span className="ww-phrase__tags">
                        <Badge kind="register" value={x.register} />
                        <Badge kind="level" value={x.level} />
                        <span className="pb-chev" aria-hidden="true">
                          ▾
                        </span>
                      </span>
                    </button>
                    {on && (
                      <div className="pb-example">
                        <p>
                          “<Example text={x.example} phrase={x.text} />”
                        </p>
                        <span className="pb-example__tools">
                          <button type="button" className="icon-btn" title={t('Listen to the sentence')} aria-label={t('Listen to the sentence')} onClick={() => speak(x.example.replace(/…/g, ''))}>
                            🔊
                          </button>
                          {user && <SaveStar text={x.text} refId={`w-${g.id}`} saved={saved} />}
                        </span>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
