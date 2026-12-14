// The avatar button at the right of the top bar and its small menu.
// On phones the bar has no room for the language and theme buttons, so they live in this menu
// (design-source/Phone: "Profile, language and theme"), together with Reminders.
import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../../app/state.jsx';
import { api } from '../../../shared/lib/api.js';
import LangSwitch from '../../../shared/components/LangSwitch.jsx';
import { useT } from '../../../i18n/index.js';
import ZIcon from '../ui/Icon.jsx';
import { ZS_PATHS } from '../routes.js';
import { setThemeChoice } from '../../../shared/lib/theme.js';
import { useTheme } from './useTheme.js';

export function ThemeButton() {
  const t = useT();
  const theme = useTheme();
  const toLight = theme === 'dark';
  return (
    <button
      type="button"
      className="zs-ibtn"
      aria-label={t(toLight ? 'Switch to light mode' : 'Switch to dark mode')}
      title={t(toLight ? 'Switch to light mode' : 'Switch to dark mode')}
      onClick={() => setThemeChoice(toLight ? 'light' : 'dark')}
    >
      <ZIcon name={toLight ? 'moon' : 'sun'} size={16} />
    </button>
  );
}

export default function ProfileMenu({ name, notifications = 0 }) {
  const t = useT();
  const { user } = useApp();
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);
  const btnRef = useRef(null);
  const panelId = useId();

  // Close on a tap outside or Escape.
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (!boxRef.current?.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        btnRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const close = () => setOpen(false);
  const initial = (name || '?').trim().charAt(0).toUpperCase() || '?';

  return (
    <div className="zs-pm" ref={boxRef}>
      <button
        ref={btnRef}
        type="button"
        className="zs-avatar"
        aria-label={t('Profile, language and theme')}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
      >
        {initial}
      </button>
      {open && (
        <div className="zs-pm__panel zs-card" id={panelId}>
          <strong className="zs-pm__name">{name}</strong>
          {!user && <small className="zs-muted">{t('Guest · your progress stays in this browser')}</small>}

          {/* Phones only: the laptop bar already shows these. */}
          <div className="zs-pm__phone">
            <div className="zs-pm__row">
              <span>{t('Theme')}</span>
              <div className="zs-seg" role="radiogroup" aria-label={t('Light or dark')}>
                {[
                  ['dark', 'moon', 'Dark'],
                  ['light', 'sun', 'Light'],
                ].map(([id, icon, label]) => (
                  <button key={id} type="button" role="radio" aria-checked={theme === id} onClick={() => setThemeChoice(id)}>
                    <ZIcon name={icon} size={14} />
                    {t(label)}
                  </button>
                ))}
              </div>
            </div>
            <div className="zs-pm__row zs-pm__row--lang">
              <span>{t('Language')}</span>
              <LangSwitch full />
            </div>
            <Link to={ZS_PATHS.reminders} className="zs-pm__link" onClick={close}>
              <ZIcon name="bell" size={16} />
              {t('Reminders')}
              {notifications > 0 && <span className="zs-badge">{notifications}</span>}
            </Link>
          </div>

          {user ? (
            <>
              <Link to="/profile" className="zs-pm__link" onClick={close}>
                <ZIcon name="user" size={16} />
                {t('My profile')}
              </Link>
              <button
                type="button"
                className="zs-pm__link"
                onClick={async () => {
                  close();
                  await api.signOut();
                }}
              >
                <ZIcon name="chevron-left" size={16} />
                {t('Log out')}
              </button>
            </>
          ) : (
            <Link to="/login" className="zs-pm__link" onClick={close}>
              <ZIcon name="user" size={16} />
              {t('Log in')}
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
