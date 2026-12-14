// Stand-in for a screen that is built in a later stage (spec section 11), so every menu link
// already opens something while we build. Each stage replaces some of these with the real screen.
import { Link } from 'react-router-dom';
import { useT } from '../../../i18n/index.js';
import { ZS_PATHS } from '../routes.js';

export default function Placeholder({ id, title, stage }) {
  const t = useT();
  return (
    <section className="zs-page zs-placeholder">
      <span className="zs-label">{id}</span>
      <h1 className="zs-title">{t(title)}</h1>
      <p className="zs-soft">{stage ? t('This screen is built in stage {n}.', { n: stage }) : t('This screen is built in a later stage.')}</p>
      {id !== 'S04' && (
        <Link to={ZS_PATHS.home} className="zs-btn zs-btn--primary">
          {t('Back to Home')}
        </Link>
      )}
    </section>
  );
}
