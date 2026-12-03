// The two side boxes of the Writing pages: "Your recent answers" (left) and "Your top mistakes" (right).
// Used on the Writing home and next to the editor.
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../../shared/lib/api.js';
import { useT } from '../../../i18n/index.js';
import Icon from '../../../shared/components/Icon.jsx';
import { PARTS } from '../rules.js';
import { PART_COLORS } from './TaskCard.jsx';
import { typeName } from './MarkedText.jsx';
import { saveDoneFrom } from '../lib/done.js';

// One fetch per visit, shared by every page that shows the boxes.
let cached = null;
let inflight = null;
function loadHistory() {
  inflight ||= Promise.all([api.writing.list(), api.writing.mistakes().catch(() => [])])
    .then(([attempts, mistakes]) => {
      saveDoneFrom(attempts);
      cached = { attempts, mistakes };
      return cached;
    })
    .finally(() => {
      inflight = null;
    });
  return inflight;
}
/** Forget the saved history (after a new check, so the boxes show it). */
export const refreshHistory = () => {
  cached = null;
};

/** { attempts, mistakes, ready, error } for the logged-in student. */
export function useWritingHistory(user) {
  const [state, setState] = useState(() => (cached ? { ...cached, ready: true, error: '' } : { attempts: [], mistakes: [], ready: false, error: '' }));
  useEffect(() => {
    if (!user || cached) return undefined;
    let alive = true;
    loadHistory()
      .then((h) => alive && setState({ ...h, ready: true, error: '' }))
      .catch((e) => alive && setState((s) => ({ ...s, ready: true, error: e.message })));
    return () => {
      alive = false;
    };
  }, [user]);
  return state;
}

/** Most frequent open mistake types: [[type, count, example]]. */
export function useTopMistakes(mistakes, n = 4) {
  return useMemo(() => {
    const byType = {};
    for (const m of mistakes) {
      if (m.mastered) continue;
      byType[m.type] ||= [m.type, 0, m];
      byType[m.type][1] += 1;
    }
    return Object.values(byType)
      .sort((a, b) => b[1] - a[1])
      .slice(0, n);
  }, [mistakes, n]);
}

const shortDate = (d) => new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });

/** Compact list of the last answers: score, task, part and date. Opens the feedback on click. */
export function RecentAnswers({ attempts, taskId = null, limit = 5 }) {
  const t = useT();
  // On a task page, answers to this task come first.
  const list = taskId ? [...attempts.filter((a) => a.task_id === taskId), ...attempts.filter((a) => a.task_id !== taskId)] : attempts;
  return (
    <section className="wx-box wx-box--recent">
      <h3 className="wx-box__title">
        <Icon name="clock" /> {t('Your recent answers')}
      </h3>
      {list.length === 0 ? (
        <p className="muted small wx-box__empty">{t('Your checked answers will appear here, with their scores.')}</p>
      ) : (
        <ul className="wx-recent">
          {list.slice(0, limit).map((a) => {
            const max = PARTS[a.part]?.maxBand || 5;
            const pct = Math.max(0, Math.min(1, Number(a.band) / max));
            return (
              <li key={a.id} className={taskId && a.task_id === taskId ? 'is-this' : ''}>
                <Link to={`/writing/result/${a.id}`}>
                  <span className="wx-recent__band" style={{ '--wc': PART_COLORS[a.part], '--pct': pct }}>
                    {Number(a.band)}
                    <small>/{max}</small>
                  </span>
                  <span className="wx-recent__body">
                    <span className="wx-recent__title">{a.task_id === 'custom' ? a.task_title || t('My essay') : a.task_title || a.task_id}</span>
                    <small className="muted">
                      {a.part} · {shortDate(a.created_at)}
                      {taskId && a.task_id === taskId && <> · {t('this task')}</>}
                    </small>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/** The student's most frequent mistake types, with one real example and a way to practise them. */
export function MistakesBox({ mistakes, compact = false }) {
  const t = useT();
  const top = useTopMistakes(mistakes, compact ? 3 : 4);
  const total = mistakes.filter((m) => !m.mastered).length;
  if (!top.length) return null;
  const max = top[0][1] || 1;
  return (
    <section className="wx-box wx-box--mistakes">
      <h3 className="wx-box__title">
        <Icon name="target" /> {compact ? t('Watch out for') : t('Your top mistakes')}
        <span className="wx-box__count">{total}</span>
      </h3>
      <ul className="wx-mist">
        {top.map(([type, n, ex]) => (
          <li key={type}>
            <span className="wx-mist__name">{t(typeName(type))}</span>
            <span className="wx-mist__bar" aria-hidden="true">
              <i style={{ width: `${(n / max) * 100}%` }} />
            </span>
            <b>{n}</b>
            {compact && ex?.original && ex?.suggestion && (
              <small className="wx-mist__ex">
                <s>{ex.original}</s> → <strong>{ex.suggestion}</strong>
              </small>
            )}
          </li>
        ))}
      </ul>
      <Link className="btn btn--small wx-box__cta" to="/writing/games/fix-the-mistake">
        {t('Fix them now')} <Icon name="arrow" />
      </Link>
    </section>
  );
}
