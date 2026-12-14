// S09 Practice (question bank): every real exam question (speaking/data, 138), free to try any time.
// Search, part chips with counts, status (New · Practised · Best 50+), topic; rows show the student's
// best real score from their saved answers. "Random 3 questions" = three Part 1.1 questions.
import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useT } from '../../../../i18n/index.js';
import { useApp } from '../../../../app/state.jsx';
import { ALL_QUESTIONS, TOPICS, topicById } from '../../../speaking/data/topics.js';
import { answerScore } from '../../../speaking/lib/results.js';
import { ZS_PATHS } from '../../routes.js';
import ZIcon from '../../ui/Icon.jsx';
import '../../ui/cards.css';
import './practice.css';

const PARTS = ['all', '1.1', '1.2', '2', '3'];
const PAGE = 20;
const STATUS = [
  ['new', 'New'],
  ['done', 'Practised'],
  ['best', 'Best 50+'],
];
const PART_TAG = { '1.1': 'zs-part--1', '1.2': 'zs-part--1', 2: 'zs-part--2', 3: 'zs-part--3' };

/** "p12-03-q5" → "p12-03": the old site saves Part 1.2 answers per question of a picture set. */
const baseId = (id = '') => id.replace(/-q[456]$/, '');

/** Per question: { tries, best } from the student's saved answers. */
export function useQuestionStats() {
  const { attempts } = useApp();
  return useMemo(() => {
    const out = new Map();
    for (const a of attempts || []) {
      const id = baseId(a.question_id);
      const s = out.get(id) || { tries: 0, best: null };
      s.tries += 1;
      const sc = answerScore(a.scores);
      if (sc != null && (s.best == null || sc > s.best)) s.best = sc;
      out.set(id, s);
    }
    return out;
  }, [attempts]);
}

export default function Practice() {
  const t = useT();
  const { user: account } = useApp();
  const stats = useQuestionStats();
  const [params, setParams] = useSearchParams();
  const part = PARTS.includes(params.get('part')) ? params.get('part') : 'all';
  const [status, setStatus] = useState(null);
  const [topic, setTopic] = useState(() => params.get('topic') || 'all');
  const [q, setQ] = useState('');
  const [shown, setShown] = useState(PAGE);

  const counts = useMemo(() => Object.fromEntries(PARTS.map((p) => [p, p === 'all' ? ALL_QUESTIONS.length : ALL_QUESTIONS.filter((x) => x.part === p).length])), []);
  const needle = q.trim().toLowerCase();
  const rows = ALL_QUESTIONS.filter((x) => {
    if (part !== 'all' && x.part !== part) return false;
    if (topic !== 'all' && x.topic !== topic) return false;
    const st = stats.get(x.id);
    if (status === 'new' && st) return false;
    if (status === 'done' && !st) return false;
    if (status === 'best' && !(st?.best >= 50)) return false;
    if (needle && !`${x.text} ${x.title || ''} ${topicById(x.topic)?.label || ''}`.toLowerCase().includes(needle)) return false;
    return true;
  });

  // Topics to work on: weak ones first (average best under 50, lowest first), then topics not tried yet.
  const weak = useMemo(() => {
    const rank = (x) => (x.avg != null && x.avg < 50 ? x.avg : x.avg == null ? 100 : 200 + x.avg);
    return TOPICS.map((tp) => {
      const qs = ALL_QUESTIONS.filter((x) => x.topic === tp.id);
      const bests = qs.map((x) => stats.get(x.id)?.best).filter((v) => v != null);
      return { ...tp, avg: bests.length ? Math.round(bests.reduce((a, b) => a + b, 0) / bests.length) : null };
    })
      .sort((a, b) => rank(a) - rank(b))
      .slice(0, 3);
  }, [stats]);

  return (
    <div className="zs-page zs-prac">
      <header>
        <h1 className="zs-title">{t('Practice')}</h1>
        <p className="zs-muted zs-prac__line">{t('Every real exam question, free to try any time. This does not lock or unlock steps.')}</p>
      </header>

      {!account && (
        <p className="zs-sample">
          {t('You can practise without an account, but only a logged-in answer is saved and marked by the AI.')} <Link to={`/login?next=${encodeURIComponent(ZS_PATHS.practice)}`}>{t('Log in')}</Link>
        </p>
      )}

      <div className="zs-prac__top">
        <label className="zs-prac__search">
          <ZIcon name="list" size={16} />
          <input
            type="search"
            aria-label={t('Search questions')}
            placeholder={t('Search a question, topic or word…')}
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setShown(PAGE);
            }}
          />
        </label>
        <Link to={`${ZS_PATHS.practice}/1.1/random`} className="zs-btn zs-btn--primary">
          {t('Random 3 questions')}
        </Link>
      </div>

      <div className="zs-prac__filters">
        <div className="zs-prac__chips" role="group" aria-label={t('Exam part')}>
          {PARTS.map((p) => (
            <button
              key={p}
              type="button"
              className="zs-prac__chip"
              aria-pressed={part === p}
              onClick={() => {
                setParams(p === 'all' ? {} : { part: p }, { replace: true });
                setShown(PAGE);
              }}
            >
              {p === 'all' ? t('All') : t('Part {n}', { n: p })} <span>{counts[p]}</span>
            </button>
          ))}
        </div>
        <div className="zs-prac__chips" role="group" aria-label={t('Status')}>
          {STATUS.map(([id, label]) => (
            <button key={id} type="button" className="zs-prac__chip is-small" aria-pressed={status === id} onClick={() => setStatus(status === id ? null : id)}>
              {t(label)}
            </button>
          ))}
          <select className="zs-prac__select" aria-label={t('Topic')} value={topic} onChange={(e) => setTopic(e.target.value)}>
            <option value="all">{t('Topic: All')}</option>
            {TOPICS.map((tp) => (
              <option key={tp.id} value={tp.id}>
                {t(tp.label)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="zs-prac__layout">
        <section className="zs-card zs-prac__list" aria-label={t('Questions')}>
          {rows.length === 0 && <p className="zs-prac__empty">{t('No questions match. Try another word or filter.')}</p>}
          {rows.slice(0, shown).map((x) => {
            const st = stats.get(x.id);
            return (
              <Link key={x.id} to={`${ZS_PATHS.practice}/${x.part}/${x.id}`} className="zs-prac__row">
                <span className={`zs-part ${PART_TAG[x.part]}`}>{x.part}</span>
                <span className="zs-prac__q">{x.text}</span>
                <span className="zs-prac__topic">{t(topicById(x.topic)?.label || '')}</span>
                <span className={`zs-prac__st ${!st ? 'is-new' : st.best == null ? 'is-none' : st.best >= 38 ? '' : 'is-low'}`}>
                  {!st ? t('New') : st.best == null ? t('Not scored') : t('Best {n}', { n: st.best })}
                </span>
              </Link>
            );
          })}
          {rows.length > shown && (
            <button type="button" className="zs-prac__more" onClick={() => setShown(shown + PAGE)}>
              {t('Show {n} more', { n: Math.min(PAGE, rows.length - shown) })} <span className="zs-muted">· {t('{n} left', { n: rows.length - shown })}</span>
            </button>
          )}
        </section>

        <aside className="zs-prac__side">
          <div className="zs-card zs-prac__box">
            <h2>{t('Topics to work on')}</h2>
            {weak.map((w) => (
              <button key={w.id} type="button" className="zs-prac__weak" onClick={() => setTopic(w.id)}>
                <span>{t(w.label)}</span>
                <span className={w.avg == null ? 'zs-muted' : w.avg < 38 ? 'is-low' : ''}>{w.avg == null ? t('not tried') : t('{n} avg', { n: w.avg })}</span>
              </button>
            ))}
          </div>
          <p className="zs-prac__note">
            <b>{t('Practice or steps?')}</b> {t('Steps move you up the staircase. Practice is free play: try anything, as often as you like.')}
          </p>
        </aside>
      </div>
    </div>
  );
}
