// An answer with marks (guide 8.6): strong phrase (green), grammar fix (wrong word struck through
// in rose, right word in bold), filler ("umm", "like": coral, wavy underline). Colour is never the
// only sign: fixes use <del>/<ins>, and screen readers hear "mistake", "better", "filler".
import { useT } from '../../../i18n/index.js';
import './marks.css';

/**
 * parts: an array of pieces, in order:
 *   'plain text'                        or { text }
 *   { good: 'a big part of our lives' }  strong phrase
 *   { wrong: 'make', right: 'makes' }    grammar fix
 *   { filler: 'Umm' }                    filler or weak link
 */
export default function MarkedText({ parts = [], legend = true, fillerLabel, className = '' }) {
  const t = useT();
  return (
    <div className={`sp-marked ${className}`}>
      <p className="sp-marked__text">
        {parts.map((p, i) => {
          if (typeof p === 'string') return <span key={i}>{p}</span>;
          if (p.good != null)
            return (
              <mark key={i} className="sp-mk sp-mk--good">
                <span className="sp-sr">{t('Strong phrase:')} </span>
                {p.good}
              </mark>
            );
          if (p.wrong != null)
            return (
              <span key={i} className="sp-mk sp-mk--fix">
                <del>
                  <span className="sp-sr">{t('Mistake:')} </span>
                  {p.wrong}
                </del>{' '}
                <ins>
                  <span className="sp-sr">{t('Better:')} </span>
                  {p.right}
                </ins>
              </span>
            );
          if (p.filler != null)
            return (
              <span key={i} className="sp-mk sp-mk--filler">
                <span className="sp-sr">{t('Filler:')} </span>
                {p.filler}
              </span>
            );
          return <span key={i}>{p.text}</span>;
        })}
      </p>
      {legend && <MarkLegend fillerLabel={fillerLabel} />}
    </div>
  );
}

/** The 3 keys under every transcript. */
export function MarkLegend({ fillerLabel }) {
  const t = useT();
  return (
    <ul className="sp-legend" aria-label={t('What the colours mean')}>
      <li>
        <span className="sp-legend__key sp-legend__key--good" aria-hidden="true" />
        {t('Strong phrase')}
      </li>
      <li>
        <span className="sp-legend__key sp-legend__key--fix" aria-hidden="true" />
        {t('Grammar fix')}
      </li>
      <li>
        <span className="sp-legend__key sp-legend__key--filler" aria-hidden="true" />
        {fillerLabel || t('Filler')}
      </li>
    </ul>
  );
}
