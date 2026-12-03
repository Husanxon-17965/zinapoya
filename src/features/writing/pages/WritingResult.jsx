import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import { api } from '../../../shared/lib/api.js';
import { useT } from '../../../i18n/index.js';
import { PageLoading } from '../../../app/App.jsx';
import Icon from '../../../shared/components/Icon.jsx';
import { useTask } from '../data/index.js';
import { PARTS, countWords } from '../rules.js';
import TaskCard from '../components/TaskCard.jsx';
import Checklist from '../components/Checklist.jsx';
import ScoreCard, { Subskills } from '../components/ScoreCard.jsx';
import MarkedText, { MarkSheet, SEVERITY, buildMarks, typeName } from '../components/MarkedText.jsx';
import SampleAnswer from '../components/SampleAnswer.jsx';
import SamplePair from '../components/SamplePair.jsx';
import { kindOf } from '../components/kinds.js';
import { UzToggle, useUz } from '../components/useUz.jsx';
import { markDone } from '../lib/done.js';
import '../writing.css';
import '../writing-ui.css';

/** Feedback screen: score → the text with every mark (mistakes listed on the right) → what to do next → samples. */
export default function WritingResult() {
  const { attemptId } = useParams();
  const { state } = useLocation();
  const t = useT();
  const [attempt, setAttempt] = useState(state?.attempt?.result ? state.attempt : null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (attempt || attemptId === 'unsaved') return;
    api.writing
      .get(attemptId)
      .then((a) => (a?.result ? setAttempt(a) : setError(t('This answer was not found.'))))
      .catch((e) => setError(e.message));
  }, [attempt, attemptId, t]);

  useEffect(() => {
    if (attempt?.id && attempt.task_id !== 'custom') markDone(attempt.part, attempt.task_id);
  }, [attempt]);

  if (attemptId === 'unsaved' && !attempt) return <Navigate to="/writing" replace />;
  if (error)
    return (
      <div className="w-page">
        <div className="card">
          <p>{error}</p>
          <Link className="btn" to="/writing">
            {t('Back to Writing')}
          </Link>
        </div>
      </div>
    );
  if (!attempt) return <PageLoading />;
  return <Result attempt={attempt} />;
}

function Result({ attempt }) {
  const t = useT();
  const navigate = useNavigate();
  const [uz] = useUz();
  const r = attempt.result;
  const custom = attempt.task_id === 'custom';
  const { task } = useTask(attempt.part, custom ? '' : attempt.task_id);
  const marks = useMemo(() => buildMarks(r), [r]);
  const [selected, setSelected] = useState(null);
  const [show, setShow] = useState('all');
  const [report, setReport] = useState({ open: false, reason: '', sent: false, busy: false });
  const [confirmDelete, setConfirmDelete] = useState(false);
  const errors = marks.map((m, i) => [m, i]).filter(([m]) => m.kind === 'error');
  const nBetter = marks.filter((m) => m.kind === 'better').length;
  const nGood = marks.filter((m) => m.kind === 'strength').length;

  async function sendReport() {
    setReport((s) => ({ ...s, busy: true }));
    try {
      await api.writing.reportScore(attempt.id, report.reason);
      setReport({ open: false, reason: '', sent: true, busy: false });
    } catch {
      setReport((s) => ({ ...s, busy: false }));
    }
  }

  async function remove() {
    await api.writing.remove(attempt.id).catch(() => {});
    navigate('/writing', { replace: true });
  }

  const pick = (i) => {
    setSelected(i);
    if (i != null && show !== 'all' && marks[i]?.kind !== show) setShow('all');
  };

  return (
    <div className="w-page wx-result">
      <nav className="w-crumbs">
        <Link to="/writing">{t('Writing')}</Link> <span aria-hidden="true">›</span>{' '}
        {custom && (
          <>
            <Link to="/writing/check">{t('Check an essay')}</Link> <span aria-hidden="true">›</span>{' '}
          </>
        )}
        <span>{t('Feedback')}</span>
      </nav>

      <div className="wx-result__top">
        <ScoreCard attempt={attempt} />
        <div className="wx-result__topside">
          <UzToggle />
          {task ? (
            <details className="wx-taskpeek">
              <summary>
                <Icon name="mail" /> {t('The task')}: <strong>{task.title}</strong>
              </summary>
              <TaskCard task={task} compact />
            </details>
          ) : (
            custom &&
            r.task?.input && (
              <details className="wx-taskpeek">
                <summary>
                  <Icon name="mail" /> {t('The task')}
                </summary>
                <div className="wx-sampletext">{r.task.input}</div>
              </details>
            )
          )}
        </div>
      </div>

      <div className="wx-result__grid">
        <section className="card wx-textcard">
          <header className="wx-textcard__head">
            <h2 className="wx-h2">
              <Icon name="pen" /> {t('Your text')}
            </h2>
            <span className="muted small">{t('{n} words', { n: attempt.word_count ?? r.words })}</span>
          </header>
          <div className="wx-chips" role="group" aria-label={t('Show')}>
            <button type="button" className={`wx-chip ${show === 'all' ? 'is-on' : ''}`} onClick={() => setShow('all')}>
              {t('Everything')}
            </button>
            <button type="button" className={`wx-chip wx-chip--bad ${show === 'error' ? 'is-on' : ''}`} onClick={() => setShow('error')}>
              <i aria-hidden="true" /> {t('Mistakes')} <b>{errors.length}</b>
            </button>
            {nBetter > 0 && (
              <button type="button" className={`wx-chip wx-chip--weak ${show === 'better' ? 'is-on' : ''}`} onClick={() => setShow('better')}>
                <i aria-hidden="true" /> {t('Weak words')} <b>{nBetter}</b>
              </button>
            )}
            {nGood > 0 && (
              <button type="button" className={`wx-chip wx-chip--good ${show === 'strength' ? 'is-on' : ''}`} onClick={() => setShow('strength')}>
                <i aria-hidden="true" /> {t('Done well')} <b>{nGood}</b>
              </button>
            )}
          </div>
          <MarkedText text={attempt.body} marks={marks} selected={selected} onSelect={pick} show={show} />
          <p className="muted small wx-textcard__hint">
            <span className="wx-key wx-key--bad">{t('Red')}</span> {t('mistake')} · <span className="wx-key wx-key--weak">{t('Yellow')}</span> {t('weak word')} ·{' '}
            <span className="wx-key wx-key--good">{t('Green')}</span> {t('done well')} — {t('tap any coloured word to see why.')}
          </p>
          {/* Narrow screens: the explanation opens under the text. */}
          <div className="wx-only-narrow">{selected !== null && <MarkSheet marks={marks} selected={selected} onSelect={pick} onClose={() => setSelected(null)} />}</div>
        </section>

        <aside className="wx-result__side" aria-label={t('Mistakes')}>
          <div className="wx-only-wide">{selected !== null && <MarkSheet marks={marks} selected={selected} onSelect={pick} onClose={() => setSelected(null)} />}</div>
          <section className="wx-box wx-box--mistakes">
            <h3 className="wx-box__title">
              <Icon name="target" /> {t('Mistakes')}
              <span className="wx-box__count">{errors.length}</span>
            </h3>
            {errors.length === 0 ? (
              <p className="muted small">{t('No mistakes found')} 🎉</p>
            ) : (
              <ol className="wx-mlist">
                {errors.map(([m, i]) => (
                  <li key={i}>
                    <button type="button" className={selected === i ? 'is-on' : ''} onClick={() => pick(i)}>
                      <span className={`wx-mlist__dot ${SEVERITY[m.severity]?.cls}`} aria-hidden="true" />
                      <span className="wx-mlist__fix">
                        <s>{m.original}</s> → <strong>{m.suggestion}</strong>
                      </span>
                      <small className="muted">{t(typeName(m.type))}</small>
                    </button>
                  </li>
                ))}
              </ol>
            )}
          </section>
          {nBetter > 0 && (
            <section className="wx-box wx-box--weak">
              <h3 className="wx-box__title">
                <Icon name="spark" /> {t('Better words')}
                <span className="wx-box__count">{nBetter}</span>
              </h3>
              <ol className="wx-mlist">
                {marks.map((m, i) =>
                  m.kind === 'better' ? (
                    <li key={i}>
                      <button type="button" className={selected === i ? 'is-on' : ''} onClick={() => pick(i)}>
                        <span className="wx-mlist__dot wx-mlist__dot--weak" aria-hidden="true" />
                        <span className="wx-mlist__fix">
                          {m.original} → <strong>{m.ideas.join(' / ')}</strong>
                        </span>
                      </button>
                    </li>
                  ) : null,
                )}
              </ol>
            </section>
          )}
        </aside>
      </div>

      <div className="wx-result__more">
        {r.top_actions?.length > 0 && (
          <section className="card wx-actions">
            <h2 className="wx-h2">
              <Icon name="flag" /> {t('Top 3 things to improve')}
            </h2>
            <ol>
              {r.top_actions.map((a, i) => (
                <li key={i}>{uz ? a.text_uz || a.text : a.text}</li>
              ))}
            </ol>
          </section>
        )}

        {r.strengths?.length > 0 && (
          <section className="card wx-good">
            <h2 className="wx-h2">
              <Icon name="check" /> {t('What you did well')}
            </h2>
            <ul>
              {r.strengths.map((s, i) => (
                <li key={i} className={kindOf(s.kind).cls}>
                  <small>{t(kindOf(s.kind).short)}</small>
                  <span>
                    <strong>“{s.quote}”</strong> — {uz ? s.why_uz || s.why : s.why}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {task && <Checklist task={task} result={r} />}

        {r.register?.note && (
          <section className={`card w-register ${r.register.ok ? 'is-ok' : 'is-bad'}`}>
            <h2 className="w-section-title">{r.register.ok ? '✅' : '⚠️'} {t('Style (register)')}</h2>
            <p>{uz ? r.register.note_uz || r.register.note : r.register.note}</p>
          </section>
        )}

        <Subskills subskills={r.subskills} notes={r.criteria_notes} />

        {task?.samples && <SamplePair task={task} title="Compare with sample answers" />}
        {task?.sample && <SampleAnswer task={task} />}
        {custom && r.model_answer && (
          <section className="card wx-samples">
            <header className="wx-samples__head">
              <h2 className="wx-h2">
                <Icon name="doc" /> {t('Model answer for this task')}
              </h2>
            </header>
            <div className="wx-sampletext">{r.model_answer}</div>
            <p className="muted small">
              {t('{n} words', { n: countWords(r.model_answer) })} · {t('Written by AI for your task. Compare the structure and borrow 3–5 phrases.')}
            </p>
          </section>
        )}

        <section className="w-next">
          {task && (
            <button type="button" className="btn btn--big" onClick={() => navigate(`/writing/${attempt.part}/${attempt.task_id}`, { state: { text: attempt.body } })}>
              {t('Improve it and check again')}
            </button>
          )}
          {custom && (
            <Link className="btn btn--big" to="/writing/check" state={{ part: attempt.part, text: attempt.body, task: r.task?.input || '' }}>
              {t('Improve it and check again')}
            </Link>
          )}
          <Link className="btn btn--ghost" to={`/writing/${attempt.part}/random`}>
            {t('Try another task')}
          </Link>
          {task?.other && (
            <Link className="btn btn--ghost" to={`/writing/${task.other}/${task.id}`}>
              {t('Write Task {p} for this email', { p: task.other })}
            </Link>
          )}
        </section>

        {attempt.id && (
          <section className="w-meta">
            {report.sent ? (
              <p className="muted small">✅ {t('Thank you! A teacher will look at this score.')}</p>
            ) : report.open ? (
              <div className="card w-report">
                <label htmlFor="w-report">{t('Why does the score feel wrong? (optional)')}</label>
                <textarea id="w-report" rows={3} value={report.reason} onChange={(e) => setReport((s) => ({ ...s, reason: e.target.value.slice(0, 500) }))} />
                <div className="w-report__actions">
                  <button type="button" className="btn btn--small" onClick={sendReport} disabled={report.busy}>
                    {t('Send')}
                  </button>
                  <button type="button" className="btn btn--ghost btn--small" onClick={() => setReport((s) => ({ ...s, open: false }))}>
                    {t('Cancel')}
                  </button>
                </div>
              </div>
            ) : (
              <button type="button" className="w-linkbtn small" onClick={() => setReport((s) => ({ ...s, open: true }))}>
                {t('This score feels wrong')}
              </button>
            )}
            {confirmDelete ? (
              <span className="small">
                {t('Delete this answer for ever?')}{' '}
                <button type="button" className="w-linkbtn small w-danger" onClick={remove}>
                  {t('Yes, delete')}
                </button>{' '}
                <button type="button" className="w-linkbtn small" onClick={() => setConfirmDelete(false)}>
                  {t('Cancel')}
                </button>
              </span>
            ) : (
              <button type="button" className="w-linkbtn small" onClick={() => setConfirmDelete(true)}>
                {t('Delete this answer')}
              </button>
            )}
            <span className="muted small">
              {t(PARTS[attempt.part].name)} · {new Date(attempt.created_at).toLocaleString()}
            </span>
          </section>
        )}
      </div>
    </div>
  );
}
