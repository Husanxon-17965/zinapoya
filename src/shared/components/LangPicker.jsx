import { useEffect, useRef, useState } from 'react';
import { deviceLang, langAsked, LANGS, loadLang, savedLang, setLang } from '../../i18n/index.js';
import Logo from './Logo.jsx';

export const LANG_PICKED = 'zp-lang-picked';

// First visit only: "Choose your language" before anything else, written in all three languages,
// because some visitors cannot read English yet. The saved (or phone) language is highlighted.
// Later the language is changed with the 🌐 switch at the top of every page.
// Styled like the homepage hero: dark space, stars, the Zinapoya logo.
// "Site language", not just "language": visitors must not think they pick the language they will learn.
const WORDS = {
  en: { pick: 'Site language', go: 'Continue in English', welcome: 'Welcome!' },
  uz: { pick: 'Sayt tili', go: 'O‘zbek tilida davom etish', welcome: 'Xush kelibsiz!' },
  ru: { pick: 'Язык сайта', go: 'Продолжить на русском', welcome: 'Добро пожаловать!' },
};

// While the visitor is choosing (a few seconds), get everything the homepage opening needs:
// every language's words, the headline fonts (Latin and Cyrillic) and the 3D staircase code
// (Hero also starts warming the scene up meanwhile). After the choice it all plays at once.
function preloadOpening() {
  LANGS.forEach((l) => loadLang(l.id));
  const sample = 'Step up Зинапоя O‘zbek';
  ['800 64px Manrope', '700 16px Manrope', '600 16px Manrope', '400 16px Manrope', '800 16px Nunito'].forEach((f) =>
    document.fonts?.load(f, sample).catch(() => {}),
  );
  import('../../features/home/landing/stairsScene.js').catch(() => {});
}

export default function LangPicker() {
  const [open, setOpen] = useState(() => !langAsked());
  const [busy, setBusy] = useState(null);
  const [closing, setClosing] = useState(false);
  const [suggested] = useState(() => savedLang() || deviceLang());
  const firstRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    preloadOpening();
    firstRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open, suggested]);

  if (!open) return null;

  async function choose(id) {
    setBusy(id);
    await setLang(id);
    // Fade out softly; the homepage title starts typing during the fade (it waits a short breath first).
    setClosing(true);
    window.dispatchEvent(new Event(LANG_PICKED));
    setTimeout(() => setOpen(false), 260);
  }

  // The suggested language goes first.
  const order = [...LANGS].sort((a, b) => (a.id === suggested ? -1 : b.id === suggested ? 1 : 0));

  return (
    <div className={`langpick-overlay ${closing ? 'is-closing' : ''}`}>
      <div className="langpick" role="dialog" aria-modal="true" aria-labelledby="langpick-title" translate="no">
        <div className="langpick__sky" aria-hidden="true" />

        <div className="langpick__brand logo logo--light">
          <Logo size={44} />
        </div>
        <p className="langpick__welcome">
          {order.map((l, i) => (
            <span key={l.id} lang={l.id}>
              {i > 0 && <span aria-hidden="true"> · </span>}
              {WORDS[l.id].welcome}
            </span>
          ))}
        </p>

        <h2 id="langpick-title" className="langpick__title">
          <i className="langpick__icon" aria-hidden="true">
            {/* a screen with a menu: the language of the site itself */}
            <svg viewBox="0 0 24 24" width="22" height="22">
              <rect x="3" y="4" width="18" height="13" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
              <path d="M7 8.5h6M7 12h10M9 21h6M12 17v4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </i>
          {order.map((l) => (
            <span key={l.id} lang={l.id}>
              {WORDS[l.id].pick}
            </span>
          ))}
        </h2>

        <div className="langpick__list">
          {order.map((l, i) => (
            <button
              key={l.id}
              ref={i === 0 ? firstRef : null}
              type="button"
              lang={l.id}
              className={`langpick__btn ${l.id === suggested ? 'is-suggested' : ''}`}
              onClick={() => choose(l.id)}
              disabled={!!busy}
            >
              <span className="langpick__badge" aria-hidden="true">
                {l.label}
              </span>
              <span className="langpick__name">
                <strong>{l.name}</strong>
                <small>{WORDS[l.id].go}</small>
              </span>
              <span className="langpick__arrow" aria-hidden="true">
                {busy === l.id ? <span className="spinner spinner--small" /> : '→'}
              </span>
            </button>
          ))}
        </div>

        <p className="langpick__note">
          <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
            <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path d="M3 12h18M12 3c2.6 2.6 3.9 5.6 3.9 9s-1.3 6.4-3.9 9c-2.6-2.6-3.9-5.6-3.9-9S9.4 5.6 12 3z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          </svg>
          <span>EN · O‘Z · РУ</span>
        </p>
      </div>
    </div>
  );
}
