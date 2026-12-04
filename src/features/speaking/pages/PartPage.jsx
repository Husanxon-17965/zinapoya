// One part's question list (opened from the hub's "Practise by part" cards). Same look as the hub:
// part colour, examiner tips, filter chips, rows with the best score out of 75 (official table).
import { useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { PARTS } from '../data/parts.js';
import { PART1_1, TOPICS } from '../data/part1_1.js';
import { PART1_2 } from '../data/part1_2.js';
import { PART2 } from '../data/part2.js';
import { PART3 } from '../data/part3.js';
import { useApp } from '../../../app/state.jsx';
import { useT } from '../../../i18n/index.js';
import { useBest } from '../lib/questions.js';
import SpIcon from '../ui/Icon.jsx';
import { Button, Chip, PartTag, partVar } from '../ui/controls.jsx';
import Prisms from '../ui/Prisms.jsx';
import './partPage.css';

function itemsFor(key) {
  if (key === '1.1') return PART1_1.map((q) => ({ id: q.id, title: q.text, group: q.topic }));
  if (key === '1.2') return PART1_2.map((s) => ({ id: s.id, title: s.title, sub: `${s.q5} · ${s.q6}`, image: s.image }));
  if (key === '2') return PART2.map((c) => ({ id: c.id, title: c.title, sub: c.questions[0], image: c.image }));
  return PART3.map((p) => ({ id: p.id, title: p.statement }));
}

export default function PartPage() {
  const { key } = useParams();
  const { attempts } = useApp();
  const [filter, setFilter] = useState('all');
  const t = useT();
  const best = useBest(attempts);
  const part = PARTS[key];
  const items = useMemo(() => (part ? itemsFor(key) : []), [key, part]);

  if (!part) return <Navigate to="/speaking" replace />;

  const rows = items.map((it) => ({ ...it, done: Boolean(best[it.id]), best: best[it.id]?.best ?? null }));
  const done = rows.filter((r) => r.done).length;
  const shown = rows.filter((r) => filter === 'all' || (filter === 'new' ? !r.done : filter === 'done' ? r.done : r.group === filter));
  const v = partVar(key);
  const filters = [
    ['all', t('All')],
    ['new', t('Not tried yet')],
    ['done', t('Practised')],
    ...(key === '1.1' ? Object.entries(TOPICS).map(([k, topic]) => [k, t(topic.label)]) : []),
  ];

  return (
    <div className="pp" style={{ '--pc': `var(--sp-part-${v})`, '--pct': `var(--sp-part-${v}-text)` }}>
      <Prisms set="quiet" />
      <nav className="pp-crumbs" aria-label={t('Breadcrumb')}>
        <Link to="/speaking">{t('Practice')}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{t(part.name)}</span>
      </nav>

      <header className="pp-head">
        <div className="pp-head__text">
          <PartTag part={key} />
          <h1 className="sp-h1">{t(part.title)}</h1>
          <p className="sp-body-l">{t(part.what)}</p>
          <div className="pp-meta">
            <span>
              <SpIcon name="clock" size={16} /> {t(part.timing)}
            </span>
            <span className="pp-meta__progress">
              <span className="pp-bar" aria-hidden="true">
                <span style={{ width: `${items.length ? (done / items.length) * 100 : 0}%` }} />
              </span>
              {t('{a} of {b} practised', { a: done, b: items.length })}
            </span>
          </div>
        </div>
        <aside className="pp-tips sp-card" aria-labelledby="pp-tips">
          <h2 id="pp-tips" className="sp-h4">
            {t('What the examiner wants')}
          </h2>
          <ol>
            {part.tips.map((tip) => (
              <li key={tip}>{t(tip)}</li>
            ))}
          </ol>
          <Button icon="dice" to={`/practice/${key}/random`}>
            {key === '1.1' ? t('Random 3 questions') : t('Random task')}
          </Button>
        </aside>
      </header>

      <div className="pp-filters" role="group" aria-label={t('Show')}>
        {filters.map(([id, label]) => (
          <Chip key={id} selected={filter === id} onClick={() => setFilter(id)}>
            {label}
          </Chip>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="pp-empty sp-card">{t('Nothing here yet.')}</p>
      ) : (
        <ul className={`pp-list sp-card ${rows[0]?.image ? 'pp-list--pics' : ''}`}>
          {shown.map((r) => (
            <li key={r.id}>
              <Link to={`/practice/${key}/${r.id}`} className="pp-row">
                {r.image ? (
                  <img className="pp-row__pic" src={r.image} alt="" loading="lazy" />
                ) : (
                  <span className="pp-row__n sp-num" aria-hidden="true">
                    {rows.indexOf(r) + 1}
                  </span>
                )}
                <span className="pp-row__text">
                  <strong>{r.title}</strong>
                  {r.sub && <small>{r.sub}</small>}
                </span>
                {r.done ? (
                  <span className="sp-label-s pp-row__best">{r.best != null ? t('Best {n}', { n: r.best }) : t('Done')}</span>
                ) : (
                  <span className="sp-label-s pp-row__new">{t('New')}</span>
                )}
                <span className="pp-row__mic" aria-hidden="true">
                  <SpIcon name="mic" size={18} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
