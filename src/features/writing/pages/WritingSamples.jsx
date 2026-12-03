import { useDeferredValue, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { useT } from '../../../i18n/index.js';
import Icon from '../../../shared/components/Icon.jsx';
import { PageLoading } from '../../../app/App.jsx';
import { GENRES, isBankId, useTask } from '../data/index.js';
import { useTaskPages } from '../data/useTaskPages.js';
import { PARTS, PART_KEYS } from '../rules.js';
import { PART_COLORS } from '../components/TaskCard.jsx';
import TaskCard from '../components/TaskCard.jsx';
import { ExplainedSample, LEVELS } from '../components/SamplePair.jsx';
import { UzToggle } from '../components/useUz.jsx';
import '../writing.css';
import '../writing-ui.css';

/** /writing/samples (the list) and /writing/samples/:part/:id (one task, both samples explained). */
export default function WritingSamples() {
  const { part, id } = useParams();
  if (part && id) {
    if (!PARTS[part] || !isBankId(part, id)) return <Navigate to="/writing/samples" replace />;
    return <SampleView key={`${part}-${id}`} part={part} id={id} />;
  }
  return <SampleList />;
}

const NO_EXCLUDE = [];

function SampleList() {
  const t = useT();
  const [part, setPart] = useState('1.2');
  const [query, setQuery] = useState('');
  const q = useDeferredValue(query.trim().toLowerCase());
  const group = part === '2' ? '2' : '1';
  const pages = useTaskPages(group, q, NO_EXCLUDE);

  return (
    <div className="w-page wx-samplespage">
      <nav className="w-crumbs">
        <Link to="/writing">{t('Writing')}</Link> <span aria-hidden="true">›</span> <span>{t('Sample answers')}</span>
      </nav>
      <header className="wx-hero">
        <div>
          <h1>{t('Sample answers')}</h1>
          <p className="muted">{t('Every task has two model answers: a B1–B2 one and a C1 one. Open a task to see both side by side, with an AI teacher explaining why each one gets its score.')}</p>
        </div>
      </header>

      <section className="wx-library">
        <div className="wx-library__head">
          <div className="wx-seg" role="tablist" aria-label={t('Task')}>
            {PART_KEYS.map((k) => (
              <button key={k} type="button" role="tab" aria-selected={part === k} className={part === k ? 'is-on' : ''} onClick={() => setPart(k)}>
                {t(PARTS[k].name)} <small>{t(PARTS[k].kind)}</small>
              </button>
            ))}
          </div>
          <label className="wx-search">
            <Icon name="search" />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('Search tasks…')} aria-label={t('Search tasks…')} />
          </label>
        </div>

        <ul className="wx-rows" aria-busy={pages.loading}>
          {pages.rows.map((x) => (
            <li key={x.id} className="wx-row">
              <span className="wx-row__n">{String(x.n).padStart(2, '0')}</span>
              <span className="wx-row__title">
                <Link to={`/writing/samples/${part}/${x.id}`}>{x.title}</Link>
                {group === '2' && x.genre && <small className="muted">{t(GENRES[x.genre].name)}</small>}
              </span>
              <span className="wx-row__acts">
                {LEVELS.map(([k, label]) => (
                  <Link key={k} to={`/writing/samples/${part}/${x.id}?level=${k}`} className="wx-tag" style={{ '--wc': PART_COLORS[part] }}>
                    {label}
                  </Link>
                ))}
              </span>
            </li>
          ))}
          {pages.loading &&
            Array.from({ length: pages.rows.length ? 3 : 8 }, (_, i) => (
              <li key={`sk${i}`} className="wx-row wx-row--skeleton" aria-hidden="true">
                <span className="wx-sk wx-sk--n" />
                <span className="wx-sk wx-sk--title" />
                <span className="wx-sk wx-sk--tags" />
              </li>
            ))}
        </ul>
        {pages.error && (
          <p className="w-error">
            {t('The task list could not load. Check your internet and try again.')}{' '}
            <button type="button" className="w-linkbtn" onClick={pages.retry}>
              {t('Try again')}
            </button>
          </p>
        )}
        {!pages.loading && !pages.error && !pages.rows.length && <p className="muted">{t('Nothing here — try another filter.')}</p>}
        {!pages.loading && pages.rows.length < pages.total && (
          <button type="button" className="btn btn--ghost wx-more" onClick={pages.more}>
            {t('Show more ({n})', { n: pages.total - pages.rows.length })}
          </button>
        )}
      </section>
    </div>
  );
}

function SampleView({ part, id }) {
  const t = useT();
  const { task, loading, error } = useTask(part, id);
  const wanted = new URLSearchParams(window.location.search).get('level');
  const [level, setLevel] = useState(wanted === 'c1' ? 'c1' : 'b');
  if (loading) return <PageLoading />;
  if (error || !task?.samples)
    return (
      <div className="w-page">
        <div className="card">
          <p>{error ? t('This task could not load. Check your internet and try again.') : t('This answer was not found.')}</p>
          <Link className="btn" to="/writing/samples">
            {t('Back to sample answers')}
          </Link>
        </div>
      </div>
    );
  const s = task.samples;
  const other = (k) => s[k === 'b' ? 'c1' : 'b']?.text || '';

  return (
    <div className="w-page wx-sampleview">
      <nav className="w-crumbs">
        <Link to="/writing">{t('Writing')}</Link> <span aria-hidden="true">›</span> <Link to="/writing/samples">{t('Sample answers')}</Link>{' '}
        <span aria-hidden="true">›</span> <span>{t(PARTS[part].name)}</span>
      </nav>

      <div className="wx-sampleview__top">
        <details className="wx-taskpeek" open>
          <summary>
            <Icon name="mail" /> {t('The task')}: <strong>{task.title}</strong>
          </summary>
          <TaskCard task={task} compact />
        </details>
        <div className="wx-sampleview__acts">
          <UzToggle />
          <Link className="btn btn--small" to={`/writing/${part}/${task.id}`}>
            <Icon name="pen" /> {t('Write it yourself')}
          </Link>
          {task.other && (
            <Link className="btn btn--ghost btn--small" to={`/writing/samples/${task.other}/${task.id}`}>
              {t('Samples for Task {p}', { p: task.other })}
            </Link>
          )}
        </div>
      </div>

      {/* Narrow screens: one sample at a time. */}
      <div className="wx-seg wx-only-narrow wx-sampleview__switch" role="tablist" aria-label={t('Level')}>
        {LEVELS.map(([k, label]) => (
          <button key={k} type="button" role="tab" aria-selected={level === k} className={level === k ? 'is-on' : ''} onClick={() => setLevel(k)}>
            {label}
          </button>
        ))}
      </div>

      <div className="wx-sampleview__grid">
        {LEVELS.map(([k, label]) =>
          s[k] ? (
            <section key={k} className={`card wx-samplecol ${level === k ? 'is-shown' : ''}`} style={{ '--wc': k === 'c1' ? 'var(--blue)' : 'var(--ink)' }}>
              <header className="wx-samplecol__head">
                <span className="wx-samplecol__level">{label}</span>
                <small className="muted">{k === 'c1' ? t('A strong, advanced answer') : t('A good answer you can reach soon')}</small>
              </header>
              <ExplainedSample task={task} level={k} text={s[k].text} other={other(k)} />
            </section>
          ) : null,
        )}
      </div>
    </div>
  );
}
