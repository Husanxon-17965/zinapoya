// 02 · All questions (guide 9, screen 02). Left: filters (part, topic, show). Right: search,
// a "Picked for you" set, then a 2-column grid of question cards and "Show more questions".
// Filters live in the address (?part=1.1&topic=travel,food&q=…&show=new,saved,low), so a filtered
// list can be linked to (the hub's "See all" opens ?topic=…) and survives going back.
import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '../../../app/state.jsx';
import { useT } from '../../../i18n/index.js';
import { PARTS, PART_KEYS } from '../data/parts.js';
import { ALL_QUESTIONS, TOPICS, topicById } from '../data/topics.js';
import { practiceLink, useBest, useSavedQuestions } from '../lib/questions.js';
import SpIcon from '../ui/Icon.jsx';
import { Button, Chip, PartTag, partVar } from '../ui/controls.jsx';
import Prisms from '../ui/Prisms.jsx';
import './questions.css';

const PAGE = 12;
const LOW = 50; // "Score under 50"
// How many to put in a "Picked for you" set: short Part 1.1 answers, or 2 longer tasks.
const SET_SIZE = { '1.1': 5, '1.2': 2, 2: 2, 3: 2 };

// The default list takes turns between the parts (1.1, 1.2, 2, 3, 1.1…), so every part shows at the top.
const MIXED = (() => {
  const byPart = PART_KEYS.map((k) => ALL_QUESTIONS.filter((x) => x.part === k));
  const out = [];
  for (let i = 0; out.length < ALL_QUESTIONS.length; i++) byPart.forEach((l) => l[i] && out.push(l[i]));
  return out;
})();

const shuffleBy = (list, seed) =>
  list
    .map((x, i) => [x, Math.sin(seed * 9301 + i * 49297) * 10000])
    .map(([x, r]) => [x, r - Math.floor(r)])
    .sort((a, b) => a[1] - b[1])
    .map(([x]) => x);

function useFilters() {
  const [params, setParams] = useSearchParams();
  const list = (k) => (params.get(k) || '').split(',').filter(Boolean);
  const f = {
    part: PART_KEYS.includes(params.get('part')) ? params.get('part') : 'all',
    topics: list('topic').filter((x) => topicById(x)),
    show: list('show'),
    q: params.get('q') || '',
  };
  const update = (patch) => {
    const next = { ...f, ...patch };
    const p = {};
    if (next.part !== 'all') p.part = next.part;
    if (next.topics.length) p.topic = next.topics.join(',');
    if (next.show.length) p.show = next.show.join(',');
    if (next.q) p.q = next.q;
    setParams(p, { replace: true });
  };
  return [f, update];
}

export default function AllQuestions() {
  const { user, attempts, stats } = useApp();
  const t = useT();
  const navigate = useNavigate();
  const best = useBest(attempts);
  const saved = useSavedQuestions(!!user);
  const [f, update] = useFilters();
  const [limit, setLimit] = useState(PAGE);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const query = f.q.trim().toLowerCase();
  const results = useMemo(
    () =>
      MIXED.filter((x) => {
        if (f.part !== 'all' && x.part !== f.part) return false;
        if (f.topics.length && !f.topics.includes(x.topic)) return false;
        if (f.show.includes('new') && best[x.id]) return false;
        if (f.show.includes('saved') && !saved.isSaved(x)) return false;
        if (f.show.includes('low') && !(best[x.id]?.best != null && best[x.id].best < LOW)) return false;
        if (query) {
          const hay = `${x.text} ${x.title || ''} ${topicById(x.topic).label} ${t(topicById(x.topic).label)}`.toLowerCase();
          if (!hay.includes(query)) return false;
        }
        return true;
      }),
    // saved.isSaved changes with the saved list
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [f.part, f.topics.join(), f.show.join(), query, best, saved.count, t],
  );
  const countFor = (k) => ALL_QUESTIONS.filter((x) => k === 'all' || x.part === k).length;
  const activeCount = (f.part !== 'all' ? 1 : 0) + f.topics.length + f.show.length;

  const random = () => {
    const pool = results.length ? results : ALL_QUESTIONS;
    const fresh = pool.filter((x) => !best[x.id]);
    const list = fresh.length ? fresh : pool;
    navigate(practiceLink(list[Math.floor(Math.random() * list.length)]));
  };

  const toggleIn = (arr, v) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  const set = (patch) => {
    update(patch);
    setLimit(PAGE);
  };

  return (
    <div className="aq sp-stage">
      <Prisms set="quiet" />

      <header className="aq__head">
        <div>
          <h1 className="sp-display-l">{t('All speaking questions')}</h1>
          <p className="sp-body-l aq__sub">{t('{n} real exam questions. Pick a part, a topic, or let us choose.', { n: ALL_QUESTIONS.length })}</p>
        </div>
        <div className="aq__actions">
          <Button kind="secondary" size="l" icon="dice" onClick={random}>
            {t('Random question')}
          </Button>
          <Button size="l" to="/mock">
            {t('Full mock test')}
          </Button>
        </div>
      </header>

      <div className="aq__layout">
        <aside className={`aq-filters sp-card ${filtersOpen ? 'is-open' : ''}`} aria-label={t('Filters')}>
          <button type="button" className="aq-filters__toggle" onClick={() => setFiltersOpen((x) => !x)} aria-expanded={filtersOpen}>
            <SpIcon name="filter" size={18} />
            {t('Filters')}
            {activeCount > 0 && <span className="aq-filters__badge">{activeCount}</span>}
            <SpIcon name="chevron-down" size={18} className="aq-filters__chev" />
          </button>

          <div className="aq-filters__body">
            <fieldset className="aq-group">
              <legend className="sp-label-s">{t('Part')}</legend>
              <div className="aq-parts">
                {['all', ...PART_KEYS].map((k) => (
                  <label key={k} className={`aq-part ${f.part === k ? 'is-on' : ''}`} style={k === 'all' ? undefined : { '--pc': `var(--sp-part-${partVar(k)})` }}>
                    <input type="radio" name="aq-part" checked={f.part === k} onChange={() => set({ part: k })} />
                    <span className="aq-part__dot" aria-hidden="true" />
                    <span className="aq-part__name">{k === 'all' ? t('All parts') : `${t(PARTS[k].name)} · ${t(PARTS[k].title)}`}</span>
                    <span className="aq-part__n sp-num">{countFor(k)}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className="aq-group">
              <legend className="sp-label-s">{t('Topic')}</legend>
              <div className="aq-chips">
                {TOPICS.map((x) => (
                  <Chip key={x.id} selected={f.topics.includes(x.id)} onClick={() => set({ topics: toggleIn(f.topics, x.id) })}>
                    {t(x.label)}
                  </Chip>
                ))}
              </div>
            </fieldset>

            <fieldset className="aq-group">
              <legend className="sp-label-s">{t('Show')}</legend>
              <div className="aq-checks">
                <Check on={f.show.includes('new')} onChange={() => set({ show: toggleIn(f.show, 'new') })} label={t('Not done yet')} />
                {user && <Check on={f.show.includes('saved')} onChange={() => set({ show: toggleIn(f.show, 'saved') })} label={t('Saved questions')} />}
                {user && <Check on={f.show.includes('low')} onChange={() => set({ show: toggleIn(f.show, 'low') })} label={t('Score under {n}', { n: LOW })} />}
              </div>
            </fieldset>

            {activeCount > 0 && (
              <button type="button" className="aq-clear" onClick={() => set({ part: 'all', topics: [], show: [] })}>
                {t('Clear filters')}
              </button>
            )}
          </div>
        </aside>

        <div className="aq__main">
          <div className="aq-search">
            <SpIcon name="search" size={20} />
            <input
              type="search"
              value={f.q}
              onChange={(e) => set({ q: e.target.value })}
              placeholder={t('Search a topic or a word, e.g. “hometown”')}
              aria-label={t('Search speaking questions')}
            />
          </div>

          <PickedForYou user={user} stats={stats} best={best} />

          <p className="sp-body-s aq__count" aria-live="polite">
            {results.length === 1 ? t('1 question') : t('{n} questions', { n: results.length })}
          </p>

          {results.length === 0 ? (
            <div className="aq-empty sp-card">
              <p className="sp-body">{t('No questions match these filters.')}</p>
              <Button kind="secondary" onClick={() => set({ part: 'all', topics: [], show: [], q: '' })}>
                {t('Clear filters')}
              </Button>
            </div>
          ) : (
            <div className="aq-grid">
              {results.slice(0, limit).map((x) => (
                <QuestionCard key={`${x.part}-${x.id}`} q={x} best={best[x.id]} saved={user ? saved : null} />
              ))}
            </div>
          )}

          {results.length > limit && (
            <Button kind="secondary" className="aq-more" onClick={() => setLimit((n) => n + PAGE)}>
              {t('Show more questions')} ({results.length - limit})
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

function Check({ on, onChange, label }) {
  return (
    <label className="aq-check">
      <input type="checkbox" checked={on} onChange={onChange} />
      <span className="aq-check__box" aria-hidden="true">
        <SpIcon name="check" size={14} strokeWidth={3} />
      </span>
      {label}
    </label>
  );
}

/** Rose banner: a short set from the learner's weakest part (or 3 easy starters for new learners). */
function PickedForYou({ user, stats, best }) {
  const t = useT();
  const scored = user && PART_KEYS.some((k) => stats.parts[k].avg !== null);
  const part = scored ? stats.weakest : '1.1';
  const size = scored ? SET_SIZE[part] : 3;
  // A new pick each day, but stable during the day.
  const day = Math.floor(Date.now() / 864e5);
  const pool = ALL_QUESTIONS.filter((x) => x.part === part);
  const fresh = pool.filter((x) => !best[x.id]);
  const set = shuffleBy(fresh.length >= size ? fresh : pool, day).slice(0, size);
  if (!set.length) return null;
  const text = scored
    ? t('Your {part} answers score lowest. Try these {n} questions next.', { part: t(PARTS[part].name), n: set.length })
    : t('New here? Start with {n} short Part 1.1 questions, just like the start of the real exam.', { n: set.length });
  return (
    <section className="aq-picked" aria-label={t('Picked for you')}>
      <span className="aq-picked__icon" aria-hidden="true">
        <SpIcon name="star" size={26} />
      </span>
      <div className="aq-picked__body">
        <span className="sp-label-s aq-picked__label">{t('Picked for you')}</span>
        <p className="sp-body-strong aq-picked__text">{text}</p>
      </div>
      <Link className="sp-btn sp-btn--m aq-picked__go" to={`/practice/${part}/${set.map((x) => x.id).join(',')}`}>
        {t('Start set')}
      </Link>
    </section>
  );
}

function QuestionCard({ q, best, saved }) {
  const t = useT();
  const on = saved?.isSaved(q);
  const text = q.part === '2' && q.title ? `${q.title}: ${q.text}` : q.text;
  return (
    <article className="aq-card sp-card">
      <div className="aq-card__top">
        <PartTag part={q.part} />
        <span className="sp-body-s aq-card__topic">{t(topicById(q.topic).label)}</span>
        {saved && (
          <button
            type="button"
            className={`aq-card__save ${on ? 'is-on' : ''}`}
            onClick={() => saved.toggle(q)}
            aria-pressed={on}
            aria-label={on ? t('Remove from saved') : t('Save question')}
            title={on ? t('Remove from saved') : t('Save question')}
          >
            <SpIcon name="bookmark" size={18} />
          </button>
        )}
      </div>
      <h2 className="aq-card__q">
        <Link to={practiceLink(q)} className="aq-card__link">
          {text}
        </Link>
      </h2>
      <div className="aq-card__foot">
        {best ? (
          <span className="sp-label-s aq-card__best">{best.best != null ? t('Best: {n}', { n: best.best }) : t('Done')}</span>
        ) : (
          <span className="sp-label-s aq-card__new">{t('New')}</span>
        )}
        <span className="aq-card__go" aria-hidden="true">
          {t('Practise')} <SpIcon name="arrow-right" size={16} />
        </span>
      </div>
    </article>
  );
}
