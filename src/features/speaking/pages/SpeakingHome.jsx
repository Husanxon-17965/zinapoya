// 01 · Practice hub (guide 9, screen 01): the screen that opens from the CEFR Speaking card.
// Top to bottom: title + search · continue + daily challenge · practise by part · pick a topic
// (+ one question from each part) · your mistakes + this week's top speakers.
// Keep the top simple: no level chips, no extra links in the title area.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../../app/state.jsx';
import JoinBar from '../../../shared/components/JoinBar.jsx';
import Avatar from '../../../shared/components/Avatar.jsx';
import { InstallSteps } from '../../../shared/components/AppSettings.jsx';
import { useInstall } from '../../../shared/lib/pwa.js';
import { PART_TOTALS } from '../../../shared/lib/steps.js';
import { useT } from '../../../i18n/index.js';
import { PARTS, PART_KEYS } from '../data/parts.js';
import { ALL_QUESTIONS, TOPICS, TOPIC_COUNT, topicById } from '../data/topics.js';
import { dailyDoneToday, dailyQuestion, tashkentDay } from '../lib/daily.js';
import { useMistakes } from '../../progress/components/useMistakes.js';
import { useLeaderboard } from '../../progress/components/Leaderboard.jsx';
import SpIcon from '../ui/Icon.jsx';
import { Button, IconButton, PartTag, partVar } from '../ui/controls.jsx';
import Prisms from '../ui/Prisms.jsx';
import { baseId, practiceLink, useBest } from '../lib/questions.js';
import './hub.css';

const ANSWER_TIME = { '1.1': '30s answers', '1.2': '45s answers', 2: '1 + 2 min', 3: '1 + 2 min' };
const TOPIC_KEY = 'zp_hub_topic';
const HIDE_INSTALL = 'su_hide_install';
const TILES = 8;

const store = {
  get: (k, d) => {
    try {
      return localStorage.getItem(k) ?? d;
    } catch {
      return d;
    }
  },
  set: (k, v) => {
    try {
      localStorage.setItem(k, v);
    } catch {
      /* storage blocked */
    }
  },
};

/** What to carry on with: the next new question in the part (and topic) answered last. */
function nextStep(attempts, best) {
  const last = attempts[0];
  if (!last) {
    const q = ALL_QUESTIONS.find((x) => x.part === '1.1');
    return { started: false, q };
  }
  const lastQ = ALL_QUESTIONS.find((x) => x.part === last.part && x.id === baseId(last));
  const inPart = ALL_QUESTIONS.filter((x) => x.part === last.part && !best[x.id]);
  const q = inPart.find((x) => x.topic === lastQ?.topic) || inPart[0] || ALL_QUESTIONS.find((x) => !best[x.id]) || lastQ;
  return { started: true, q };
}

function hoursLeftToday() {
  // The daily challenge changes at midnight, Tashkent time.
  const nextDay = (tashkentDay() + 1) * 864e5 - 5 * 3600e3;
  return Math.max(1, Math.ceil((nextDay - Date.now()) / 3600e3));
}

export default function Home() {
  const { user, attempts } = useApp();
  const t = useT();
  const best = useBest(attempts);

  return (
    <div className="hub sp-stage">
      <Prisms set="hub" />
      <JoinBar areaId="cefr" />

      <header className="hub__head">
        <div>
          <h1 className="sp-h1">{t('Speaking practice')}</h1>
          <p className="sp-body hub__sub">{t('Search a question, or pick a part or topic below.')}</p>
        </div>
        <SearchBox best={best} />
      </header>

      <div className="hub__row">
        <ContinueCard attempts={attempts} best={best} />
        <DailyCard attempts={attempts} />
      </div>

      <section className="hub__block" aria-labelledby="hub-parts">
        <div className="hub__title">
          <h2 id="hub-parts" className="sp-h2">
            {t('Practise by part')}
          </h2>
          <span className="sp-body-s hub__aside">{t('Real timing in every part')}</span>
        </div>
        <div className="hub__parts">
          {PART_KEYS.map((k) => (
            <PartCard key={k} k={k} done={doneIn(best, k)} />
          ))}
        </div>
      </section>

      <TopicPicker best={best} attempts={attempts} />

      {user && (
        <div className="hub__row hub__row--half">
          <MistakesCard />
          <TopSpeakers />
        </div>
      )}

      <InstallCard />
    </div>
  );
}

/* ---------------- Search ---------------- */

function SearchBox({ best }) {
  const t = useT();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);
  const query = q.trim().toLowerCase();
  const results = useMemo(() => {
    if (query.length < 2) return [];
    const topicIds = TOPICS.filter((x) => t(x.label).toLowerCase().includes(query) || x.label.toLowerCase().includes(query)).map((x) => x.id);
    return ALL_QUESTIONS.filter((x) => `${x.text} ${x.title || ''}`.toLowerCase().includes(query) || topicIds.includes(x.topic)).slice(0, 8);
  }, [query, t]);

  // Close the list when the learner clicks somewhere else.
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => !boxRef.current?.contains(e.target) && setOpen(false);
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  const random = () => {
    const pool = ALL_QUESTIONS.filter((x) => !best[x.id]);
    const list = pool.length ? pool : ALL_QUESTIONS;
    navigate(practiceLink(list[Math.floor(Math.random() * list.length)]));
  };

  return (
    <div className="hub-search" ref={boxRef}>
      <form
        className="hub-search__box"
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (results[0]) navigate(practiceLink(results[0]));
        }}
      >
        <SpIcon name="search" size={20} />
        <input
          type="search"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
          placeholder={t('Search any question, topic or word…')}
          aria-label={t('Search speaking questions')}
          aria-controls="hub-search-list"
          aria-expanded={open && query.length >= 2}
        />
        <Link to="/questions" className="hub-search__filters">
          <SpIcon name="filter" size={18} />
          <span>{t('Filters')}</span>
        </Link>
        <IconButton icon="dice" label={t('Random question')} kind="green" size={42} onClick={random} />
      </form>
      {open && query.length >= 2 && (
        <div className="hub-search__list sp-card" id="hub-search-list">
          {results.length === 0 ? (
            <p className="sp-body-s hub-search__none">{t('No questions found. Try another word.')}</p>
          ) : (
            results.map((x) => <QuestionRow key={`${x.part}-${x.id}`} q={x} best={best[x.id]} />)
          )}
        </div>
      )}
    </div>
  );
}

// Questions practised in a part, counted like the part page: one per Part 1.2 picture set, not per question.
const doneIn = (best, part) => ALL_QUESTIONS.filter((q) => q.part === part && best[q.id]).length;

/* ---------------- Continue + daily ---------------- */

function ContinueCard({ attempts, best }) {
  const t = useT();
  const { started, q } = nextStep(attempts, best);
  if (!q) return null;
  const part = q.part;
  const done = doneIn(best, part);
  const total = PART_TOTALS[part];
  const topic = topicById(q.topic);
  return (
    <Link to={practiceLink(q)} className="hub-continue sp-card sp-card--link" style={{ '--pc': `var(--sp-part-${partVar(part)})`, '--pct': `var(--sp-part-${partVar(part)}-text)` }}>
      <span className="hub-continue__play" aria-hidden="true">
        <SpIcon name="play" size={22} />
      </span>
      <div className="hub-continue__body">
        <span className="sp-label-s hub-continue__label">
          {started ? t('Continue') : t('Start here')} · {t(`Part ${part}`)} · {t(topic.label)}
        </span>
        <span className="sp-h3 hub-continue__q">{q.text}</span>
        <span className="hub-continue__progress">
          <span className="hub-bar">
            <span style={{ width: `${Math.min(100, (done / total) * 100)}%` }} />
          </span>
          <span className="sp-body-s">{t('{a} of {b} done in {part}', { a: done, b: total, part: t(`Part ${part}`) })}</span>
        </span>
      </div>
      <span className="sp-btn sp-btn--primary hub-continue__go">{started ? t('Resume') : t('Start')}</span>
    </Link>
  );
}

function DailyCard({ attempts }) {
  const t = useT();
  const daily = dailyQuestion();
  const done = dailyDoneToday(attempts);
  return (
    <Link to={`/practice/${daily.part}/${daily.id}?daily=1`} className={`hub-daily sp-card sp-card--link ${done ? 'is-done' : ''}`}>
      <span className="hub-daily__top">
        <span className="sp-label-s hub-daily__label">{t('Daily challenge')}</span>
        <span className="sp-body-s hub-daily__ends">{done ? t('Done today') : t('ends in {n} h', { n: hoursLeftToday() })}</span>
      </span>
      <span className="sp-h4 hub-daily__q">{daily.text}</span>
      <span className="sp-label hub-daily__xp">
        {done ? (
          <>
            <SpIcon name="check" size={16} /> {t('Come back tomorrow for a new one')}
          </>
        ) : (
          `${t(`Part ${daily.part}`)} · ${t('+20 bonus points')}`
        )}
      </span>
    </Link>
  );
}

/* ---------------- Parts ---------------- */

function PartCard({ k, done }) {
  const t = useT();
  const p = PARTS[k];
  const total = PART_TOTALS[k];
  const v = partVar(k);
  return (
    <Link to={`/part/${k}`} className="hub-part sp-card sp-card--link" style={{ '--pc': `var(--sp-part-${v})`, '--pct': `var(--sp-part-${v}-text)` }}>
      <span className="hub-part__top">
        <span className="hub-part__num" aria-hidden="true">
          {k}
        </span>
        <span className="sp-body-s hub-part__time">{t(ANSWER_TIME[k])}</span>
      </span>
      <span className="sp-h4 hub-part__title">
        <span className="sp-sr">{t(p.name)}: </span>
        {t(p.title)}
      </span>
      <span className="hub-part__progress">
        <span className="hub-bar">
          <span style={{ width: `${Math.min(100, (done / total) * 100)}%` }} />
        </span>
        <span className="sp-body-s sp-num" aria-label={t('{a} of {b} done', { a: done, b: total })}>
          {done}/{total}
        </span>
      </span>
    </Link>
  );
}

/* ---------------- Topics ---------------- */

function TopicPicker({ best, attempts }) {
  const t = useT();
  const [all, setAll] = useState(false);
  const [topic, setTopicState] = useState(() => {
    const saved = store.get(TOPIC_KEY, '');
    if (topicById(saved)) return saved;
    // First visit: the topic of the last answer, or Travel (as in the design).
    const last = attempts[0];
    return (last && ALL_QUESTIONS.find((x) => x.part === last.part && x.id === baseId(last))?.topic) || 'travel';
  });
  const setTopic = (id) => {
    setTopicState(id);
    store.set(TOPIC_KEY, id);
  };

  // The chosen topic always shows, even when it is not one of the first 8 tiles.
  const first = TOPICS.slice(0, TILES);
  const tiles = all ? TOPICS : first.some((x) => x.id === topic) ? first : [...first.slice(0, TILES - 1), topicById(topic)];
  const list = ALL_QUESTIONS.filter((x) => x.topic === topic);
  // One from each part: the first new one, else the first.
  const onePerPart = PART_KEYS.map((k) => {
    const inPart = list.filter((x) => x.part === k);
    return inPart.find((x) => !best[x.id]) || inPart[0];
  }).filter(Boolean);
  const label = t(topicById(topic).label);

  return (
    <section className="hub__block" aria-labelledby="hub-topics">
      <div className="hub__title">
        <h2 id="hub-topics" className="sp-h2">
          {t('Pick a topic')}
        </h2>
        <button type="button" className="hub-link" onClick={() => setAll((x) => !x)} aria-expanded={all}>
          {all ? t('Fewer topics') : t('All {n} topics', { n: TOPICS.length })} <SpIcon name={all ? 'chevron-down' : 'arrow-right'} size={16} />
        </button>
      </div>
      <div className="hub-topics" role="radiogroup" aria-label={t('Topics')}>
        {tiles.map((x) => (
          <button
            key={x.id}
            type="button"
            role="radio"
            aria-checked={x.id === topic}
            className={`hub-topic ${x.id === topic ? 'is-on' : ''}`}
            onClick={() => setTopic(x.id)}
          >
            <span className="hub-topic__icon" aria-hidden="true">
              <SpIcon name={x.icon} size={22} />
            </span>
            <span className="sp-label hub-topic__name">{t(x.label)}</span>
            <span className="sp-body-s hub-topic__count">{t('{n} questions', { n: TOPIC_COUNT[x.id] })}</span>
          </button>
        ))}
      </div>

      <div className="hub-qpanel sp-card" aria-live="polite">
        <div className="hub-qpanel__head">
          <h3 className="sp-label">{t('{topic} · one question from each part', { topic: label })}</h3>
          <Link to={`/questions?topic=${topic}`} className="hub-link">
            {t('See all {n}', { n: list.length })}
          </Link>
        </div>
        <div className="hub-qpanel__list">
          {onePerPart.map((x) => (
            <QuestionRow key={`${x.part}-${x.id}`} q={x} best={best[x.id]} />
          ))}
        </div>
      </div>
    </section>
  );
}

function QuestionRow({ q, best }) {
  const t = useT();
  return (
    <Link to={practiceLink(q)} className="hub-qrow">
      <PartTag part={q.part} />
      <span className="sp-body hub-qrow__text">{q.part === '2' && q.title ? `${q.title}: ${q.text}` : q.text}</span>
      {best ? (
        <span className="sp-label-s hub-qrow__best">{best.best != null ? t('Best {n}', { n: best.best }) : t('Done')}</span>
      ) : (
        <span className="sp-label-s hub-qrow__new">{t('New')}</span>
      )}
      <span className="hub-qrow__mic" aria-hidden="true">
        <SpIcon name="mic" size={18} />
      </span>
    </Link>
  );
}

/* ---------------- Mistakes + leaderboard ---------------- */

function MistakesCard() {
  const t = useT();
  const { ready, todo } = useMistakes();
  return (
    <section className="hub-card sp-card" aria-labelledby="hub-mistakes">
      <div className="hub__title hub__title--card">
        <h2 id="hub-mistakes" className="sp-h3">
          {t('Your mistakes')}
        </h2>
        {todo.length > 0 && (
          <Link to="/mistakes" className="hub-link">
            {t('See all {n}', { n: todo.length })}
          </Link>
        )}
      </div>
      {!ready ? (
        <div className="hub-skeleton" aria-hidden="true" />
      ) : todo.length === 0 ? (
        <p className="sp-body-s hub-card__empty">{t('No mistakes saved yet. After each answer, the AI feedback collects your mistakes here so you can fix them.')}</p>
      ) : (
        <>
          <ul className="hub-mistakes">
            {todo.slice(0, 3).map((m) => (
              <li key={m.key}>
                <span className="hub-mistakes__fix">
                  <del>{m.original}</del> <span aria-hidden="true">→</span> <ins>{m.better}</ins>
                </span>
                <span className="sp-body-s hub-mistakes__meta">
                  {t(m.category.name)} · ×{m.times}
                </span>
              </li>
            ))}
          </ul>
          <Button to="/mistakes" icon="target">
            {t('Fix them in a 5-min drill')}
          </Button>
        </>
      )}
    </section>
  );
}

function TopSpeakers() {
  const t = useT();
  const { rows, error, me } = useLeaderboard();
  const ranked = (rows || []).filter((r) => r.points > 0);
  const top = ranked.slice(0, 3);
  const meShown = top.some((r) => r.is_me);
  // The learner just above me, to show how close the next place is.
  const ahead = me && me.rank > 1 ? ranked.filter((r) => r.points > me.points).at(-1) : null;

  return (
    <section className="hub-card sp-card" aria-labelledby="hub-top">
      <div className="hub__title hub__title--card">
        <h2 id="hub-top" className="sp-h3">
          {t('This week’s top speakers')}
        </h2>
        <Link to="/leaderboard" className="hub-link">
          {t('Full board')}
        </Link>
      </div>
      {error ? (
        <p className="sp-body-s hub-card__empty">{t('The leaderboard is not available right now.')}</p>
      ) : !rows ? (
        <div className="hub-skeleton" aria-hidden="true" />
      ) : top.length === 0 ? (
        <p className="sp-body-s hub-card__empty">{t('No points yet this week. Be the first!')}</p>
      ) : (
        <>
          <ol className="hub-board">
            {top.map((r, i) => (
              <BoardRow key={`${r.rank}-${r.name}-${i}`} r={r} />
            ))}
            {me && !meShown && me.points > 0 && <BoardRow r={me} />}
          </ol>
          {ahead && (
            <p className="sp-body-s hub-card__note">
              {t('{n} pts more to pass {name} and reach place {place}.', { n: ahead.points - me.points + 1, name: ahead.name.split(' ')[0], place: ahead.rank })}
            </p>
          )}
        </>
      )}
    </section>
  );
}

function BoardRow({ r }) {
  const t = useT();
  return (
    <li className={`hub-board__row ${r.is_me ? 'is-me' : ''}`}>
      <span className={`hub-board__rank sp-num r${r.rank}`}>{r.rank}</span>
      <Avatar name={r.name} url={r.avatar_url} size={36} />
      <span className="hub-board__name">{r.is_me ? t('You') : r.name}</span>
      <span className="hub-board__pts sp-num">{t('{n} pts', { n: r.points.toLocaleString('en-US') })}</span>
    </li>
  );
}

/* ---------------- Install ---------------- */

function InstallCard() {
  const { state, install } = useInstall();
  const t = useT();
  const [hidden, setHidden] = useState(() => store.get(HIDE_INSTALL, '') === '1');
  const [steps, setSteps] = useState(false);
  if (hidden || (state !== 'prompt' && state !== 'ios')) return null;
  return (
    <section className="hub-install sp-card">
      <div>
        <h2 className="sp-h4">{t('Put Zinapoya on your home screen')}</h2>
        <p className="sp-body-s">{t('Practise in one tap, like a real app.')}</p>
        {steps && <InstallSteps />}
      </div>
      <div className="hub-install__btns">
        {state === 'prompt' ? (
          <Button kind="secondary" onClick={install}>
            {t('Install')}
          </Button>
        ) : (
          !steps && (
            <Button kind="secondary" onClick={() => setSteps(true)}>
              {t('How?')}
            </Button>
          )
        )}
        <IconButton
          icon="close"
          label={t('Hide')}
          onClick={() => {
            setHidden(true);
            store.set(HIDE_INSTALL, '1');
          }}
        />
      </div>
    </section>
  );
}
