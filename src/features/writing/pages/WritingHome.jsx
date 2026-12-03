import { useDeferredValue, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../../app/state.jsx';
import { useT } from '../../../i18n/index.js';
import Icon from '../../../shared/components/Icon.jsx';
import { GENRES, ownTasks } from '../data/index.js';
import { PARTS, PART_KEYS } from '../rules.js';
import { PART_COLORS } from '../components/TaskCard.jsx';
import { MistakesBox, RecentAnswers, useWritingHistory } from '../components/Rails.jsx';
import { useCounts, useTaskPages } from '../data/useTaskPages.js';
import '../writing.css';
import '../writing-ui.css';

/**
 * Writing home. Three clear starting points (write like the exam · check any essay · learn from samples),
 * then the task list. On wide screens: recent answers on the left, mistakes to work on on the right.
 */
export default function WritingHome() {
  const t = useT();
  const { user } = useApp();
  const [group, setGroup] = useState('1');
  const [query, setQuery] = useState('');
  const [onlyNew, setOnlyNew] = useState(false);
  const q = useDeferredValue(query.trim().toLowerCase());
  const { attempts, mistakes, error: loadError } = useWritingHistory(user);
  const counts = useCounts();

  // Best score per part + task, to mark rows.
  const best = useMemo(() => {
    const m = {};
    for (const a of attempts) {
      const k = `${a.part}|${a.task_id}`;
      if (m[k] === undefined || Number(a.band) > m[k]) m[k] = Number(a.band);
    }
    return m;
  }, [attempts]);
  const parts = group === '1' ? ['1.1', '1.2'] : ['2'];
  const doneIds = useMemo(() => (onlyNew ? [...new Set(attempts.filter((a) => parts.includes(a.part)).map((a) => a.task_id))].sort() : []), [onlyNew, attempts, group]); // eslint-disable-line react-hooks/exhaustive-deps
  const pages = useTaskPages(group, q, doneIds);

  // The hand-made tasks come after the last page of the bank.
  const own = ownTasks(group).filter((x) => (!q || x.title.toLowerCase().includes(q)) && !doneIds.includes(x.id));
  const bankDone = !pages.loading && pages.rows.length >= pages.total;
  const rows = bankDone ? [...pages.rows.map((x) => ({ ...x, source: 'bank' })), ...own] : pages.rows.map((x) => ({ ...x, source: 'bank' }));
  const total = pages.total + own.length;
  const ownCount = (g) => ownTasks(g).length;
  const hasSide = user && attempts.length > 0;

  return (
    <div className="wx-home">
      <aside className="wx-rail wx-rail--left" aria-label={t('Your recent answers')}>
        {user && <RecentAnswers attempts={attempts} />}
      </aside>

      <div className="wx-home__main">
        <nav className="section-crumbs">
          <Link to="/cefr">CEFR</Link> <span aria-hidden="true">›</span> <span>{t('Writing')}</span>
        </nav>
        <header className="wx-hero">
          <div>
            <h1>{t('Writing')}</h1>
            <p className="muted">{t('Practise all three tasks of the new Multilevel writing paper, get every mistake marked by AI and learn from model answers.')}</p>
          </div>
          <ul className="wx-facts" aria-label={t('The writing paper')}>
            {PART_KEYS.map((k) => (
              <li key={k} style={{ '--wc': PART_COLORS[k] }}>
                <strong>{t(PARTS[k].name)}</strong>
                <span>{k === '1.1' ? t('about 50 words') : t('{a}–{b} words', { a: PARTS[k].min, b: PARTS[k].max })}</span>
              </li>
            ))}
            <li>
              <strong>60 {t('min')}</strong>
              <span>{t('score out of 75')}</span>
            </li>
          </ul>
        </header>

        <section className="wx-focus" aria-label={t('Start here')}>
          <article className="wx-fcard wx-fcard--write">
            <span className="wx-fcard__icon">
              <Icon name="pen" />
            </span>
            <h2>{t('Write like the exam')}</h2>
            <p>{t('Pick a task, write with a timer and get a band, every mistake marked and better words.')}</p>
            <div className="wx-fcard__actions">
              {PART_KEYS.map((k) => (
                <Link key={k} className="wx-pill" to={`/writing/${k}/random`} style={{ '--wc': PART_COLORS[k] }}>
                  {t(PARTS[k].name)}
                </Link>
              ))}
            </div>
          </article>
          <Link to="/writing/check" className="wx-fcard wx-fcard--check">
            <span className="wx-fcard__icon">
              <Icon name="scan" />
            </span>
            <h2>{t('Check an essay')}</h2>
            <p>{t('Paste, upload or photograph any essay or email. Get an estimated mark, the reasons and fixes.')}</p>
            <span className="wx-fcard__go">
              {t('Check now')} <Icon name="arrow" />
            </span>
          </Link>
          <Link to="/writing/samples" className="wx-fcard wx-fcard--samples">
            <span className="wx-fcard__icon">
              <Icon name="doc" />
            </span>
            <h2>{t('Sample answers')}</h2>
            <p>{t('{n} tasks, each with a B1–B2 and a C1 answer, explained like a teacher would.', { n: counts ? counts[1] + counts[2] : 120 })}</p>
            <span className="wx-fcard__go">
              {t('Learn from samples')} <Icon name="arrow" />
            </span>
          </Link>
        </section>

        {loadError && <p className="w-error">{loadError}</p>}

        {/* Narrow screens: the two side boxes come here, small. */}
        {hasSide && (
          <div className="wx-narrow-rails">
            <MistakesBox mistakes={mistakes} />
            <RecentAnswers attempts={attempts} limit={3} />
          </div>
        )}

        <section className="wx-library" aria-labelledby="wx-tasks">
          <div className="wx-library__head">
            <h2 id="wx-tasks" className="wx-h2">
              <Icon name="list" /> {t('All tasks')}
            </h2>
            <div className="wx-seg" role="tablist">
              {[
                ['1', 'Part 1 · Emails'],
                ['2', 'Part 2 · Posts'],
              ].map(([g, label]) => (
                <button key={g} type="button" role="tab" aria-selected={group === g} className={group === g ? 'is-on' : ''} onClick={() => setGroup(g)}>
                  {t(label)} {counts && <small>{counts[g] + ownCount(g)}</small>}
                </button>
              ))}
            </div>
          </div>
          <div className="wx-tools">
            <label className="wx-search">
              <Icon name="search" />
              <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('Search tasks…')} aria-label={t('Search tasks…')} />
            </label>
            {user && (
              <label className="wx-toggle">
                <input type="checkbox" checked={onlyNew} onChange={(e) => setOnlyNew(e.target.checked)} /> {t('Not done yet')}
              </label>
            )}
          </div>

          <ul className="wx-rows" aria-busy={pages.loading}>
            {rows.map((x) => (
              <li key={x.id} className="wx-row">
                <span className="wx-row__n">{x.n ? String(x.n).padStart(2, '0') : '·'}</span>
                <span className="wx-row__title">
                  <Link to={`/writing/${group === '2' ? '2' : '1.1'}/${x.id}`}>{x.title}</Link>
                  {group === '2' && x.genre && <small className="muted">{t(GENRES[x.genre].name)}</small>}
                </span>
                <span className="wx-row__acts">
                  {parts.map((p) => {
                    const b = best[`${p}|${x.id}`];
                    return (
                      <Link key={p} to={`/writing/${p}/${x.id}`} className={`wx-tag ${b !== undefined ? 'is-done' : ''}`} style={{ '--wc': PART_COLORS[p] }} title={t(PARTS[p].kind)}>
                        {p === '2' ? t('Write') : p}
                        {b !== undefined && <b>{b}</b>}
                      </Link>
                    );
                  })}
                  {x.source === 'bank' && (
                    <Link to={`/writing/samples/${group === '2' ? '2' : '1.2'}/${x.id}`} className="wx-tag wx-tag--ghost" title={t('Sample answers')} aria-label={t('Sample answers')}>
                      <Icon name="doc" />
                    </Link>
                  )}
                </span>
              </li>
            ))}
            {pages.loading &&
              Array.from({ length: rows.length ? 3 : 8 }, (_, i) => (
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
          {!pages.loading && !pages.error && !rows.length && <p className="muted">{t('Nothing here — try another filter.')}</p>}
          {!pages.loading && pages.rows.length < pages.total && (
            <button type="button" className="btn btn--ghost wx-more" onClick={pages.more}>
              {t('Show more ({n})', { n: total - rows.length })}
            </button>
          )}
        </section>

        <p className="muted small w-home__note">{t('Scores are AI estimates using the official UzBMB criteria, not official results.')}</p>
      </div>

      <aside className="wx-rail wx-rail--right" aria-label={t('Your top mistakes')}>
        {user && <MistakesBox mistakes={mistakes} />}
        <Link to="/writing/games" className="wx-mini wx-mini--games">
          <Icon name="game" />
          <span>
            <strong>{t('Writing games')}</strong>
            <small className="muted">{t('Quick drills: task points, style, order, mistakes')}</small>
          </span>
        </Link>
      </aside>
    </div>
  );
}
