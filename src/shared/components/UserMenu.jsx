import { useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Avatar from './Avatar.jsx';
import { useT } from '../../i18n/index.js';
import { useApp } from '../../app/state.jsx';
import { api } from '../lib/api.js';

// The avatar button and its account menu (profile, class, "About you", log out, privacy).
// Used by the site's top bar and by the Speaking top bar. `extra` = more items at the top of the menu
// (the Speaking bar puts the light/dark switch there on phones).
export default function UserMenu({ size = 40, extra = null }) {
  const { user, profile } = useApp();
  const navigate = useNavigate();
  const t = useT();
  const menuRef = useRef(null);
  if (!user) return null;
  const name = profile?.name || user?.name || '';
  const isTeacher = profile?.role === 'teacher';
  const close = () => menuRef.current?.removeAttribute('open');

  return (
    <details className="usermenu" ref={menuRef}>
      <summary aria-label={t('Account menu')}>
        <Avatar name={name} url={profile?.avatar_url} size={size} />
      </summary>
      <div className="usermenu__panel">
        <strong>{name}</strong>
        <small>{user.email}</small>
        {extra}
        <Link className="btn btn--small" to="/profile" onClick={close}>
          👤 {t('My profile')}
        </Link>
        {isTeacher && (
          <Link className="btn btn--small" to="/teacher" onClick={close}>
            🧑‍🏫 {t('Class')}
          </Link>
        )}
        {profile && 'onboarded_at' in profile && (
          <Link className="btn btn--ghost btn--small" to="/welcome?edit=1&next=%2Fmy" onClick={close}>
            📝 {t('About you')}
          </Link>
        )}
        <button
          className="btn btn--ghost btn--small"
          onClick={async () => {
            await api.signOut();
            navigate('/');
          }}
        >
          {t('Log out')}
        </button>
        <Link className="usermenu__privacy" to="/privacy" onClick={close}>
          {t('Privacy policy')}
        </Link>
      </div>
    </details>
  );
}
