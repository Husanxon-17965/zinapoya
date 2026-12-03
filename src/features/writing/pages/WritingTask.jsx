import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import { api } from '../../../shared/lib/api.js';
import { useApp } from '../../../app/state.jsx';
import { useT } from '../../../i18n/index.js';
import { nextTask, taskForServer, useTask } from '../data/index.js';
import { PARTS, countWords } from '../rules.js';
import { precheck } from '../precheck.js';
import TaskCard from '../components/TaskCard.jsx';
import WordBar from '../components/WordBar.jsx';
import Checklist from '../components/Checklist.jsx';
import { useUz, UzToggle } from '../components/useUz.jsx';
import SampleAnswer from '../components/SampleAnswer.jsx';
import SamplePair from '../components/SamplePair.jsx';
import { PageLoading } from '../../../app/App.jsx';
import Icon from '../../../shared/components/Icon.jsx';
import { MistakesBox, RecentAnswers, refreshHistory, useWritingHistory } from '../components/Rails.jsx';
import '../writing-ui.css';
import { readDone } from '../lib/done.js';
import '../writing.css';

const draftKey = (part, id) => `zp_wdraft_${part}_${id}`;
const STEPS = ['Reading your text…', 'Checking the task points…', 'Checking grammar and words…', 'Comparing with the official criteria…', 'Almost done…'];

const readDraft = (part, id) => {
  try {
    return localStorage.getItem(draftKey(part, id)) || '';
  } catch {
    return '';
  }
};
const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export default function WritingTask() {
  const { part, id } = useParams();
  if (id === 'random') return <RandomTask part={part} />;
  // A new key per task resets the editor when the student moves to another task.
  return <TaskLoader key={`${part}-${id}`} part={part} id={id} />;
}

// Picks a task the student has not done yet (the list of ids comes from the database).
function RandomTask({ part }) {
  const [to, setTo] = useState(null);
  useEffect(() => {
    let alive = true;
    nextTask(part, readDone(part)).then((pick) => alive && setTo(pick ? `/writing/${part}/${pick.id}` : '/writing'));
    return () => {
      alive = false;
    };
  }, [part]);
  return to ? <Navigate to={to} replace /> : <PageLoading />;
}

// Tasks from the big bank arrive a moment later (fetched once); show a spinner meanwhile.
function TaskLoader({ part, id }) {
  const t = useT();
  const { task, loading, error } = useTask(part, id);
  if (loading) return <PageLoading />;
  if (error)
    return (
      <div className="w-page">
        <div className="card">
          <p>{t('This task could not load. Check your internet and try again.')}</p>
          <Link className="btn" to="/writing">
            {t('Back to Writing')}
          </Link>
        </div>
      </div>
    );
  if (!task) return <Navigate to="/writing" replace />;
  return <TaskScreen part={part} id={id} task={task} />;
}

function TaskScreen({ part, id, task }) {
  const t = useT();
  const navigate = useNavigate();
  const { state, pathname } = useLocation();
  const { user } = useApp();
  const [uz] = useUz();
  const history = useWritingHistory(user);
  const [text, setText] = useState(() => state?.text ?? readDraft(part, id));
  const [startedAt, setStartedAt] = useState(null);
  const [now, setNow] = useState(Date.now());
  const [checking, setChecking] = useState(false);
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const saveTimer = useRef(null);
  const deferred = useDeferredValue(text);
  const pre = useMemo(() => precheck(part, deferred, { source: task?.input }), [part, deferred, task]);
  const words = countWords(text);

  // Autosave on this device a moment after typing stops.
  useEffect(() => {
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      try {
        if (text.trim()) localStorage.setItem(draftKey(part, id), text);
        else localStorage.removeItem(draftKey(part, id));
      } catch {
        /* storage full or blocked */
      }
    }, 1500);
    return () => clearTimeout(saveTimer.current);
  }, [text, part, id]);

  // A soft timer that starts with the first letter.
  useEffect(() => {
    if (!startedAt) return undefined;
    const tick = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(tick);
  }, [startedAt]);

  // Progress messages while the AI works, so the screen never looks frozen.
  useEffect(() => {
    if (!checking) return undefined;
    setStep(0);
    const s = setInterval(() => setStep((n) => Math.min(n + 1, STEPS.length - 1)), 5000);
    return () => clearInterval(s);
  }, [checking]);

  const p = PARTS[part];
  const elapsed = startedAt ? Math.round((now - startedAt) / 1000) : 0;
  const overTime = elapsed > p.minutes * 60;

  function onChange(e) {
    if (!startedAt) setStartedAt(Date.now());
    setText(e.target.value);
    setError('');
  }

  async function check() {
    setChecking(true);
    setError('');
    try {
      const { attempt } = await api.writing.check({ part, text, task: taskForServer(task), mode: 'quick', timeSpent: elapsed || null });
      try {
        localStorage.removeItem(draftKey(part, id));
      } catch {
        /* ignore */
      }
      refreshHistory();
      navigate(`/writing/result/${attempt.id || 'unsaved'}`, { state: { attempt } });
    } catch (e) {
      setError(e.message || t('Something went wrong. Please try again.'));
      setChecking(false);
    }
  }

  const hints = pre.hints.length > 0 && (
    <ul className="w-hints wx-livehints" aria-live="polite">
      {pre.hints.map((h) => (
        <li key={h.id} className={`w-hint w-hint--${h.tone}`}>
          {uz ? h.text_uz : h.text}
        </li>
      ))}
    </ul>
  );

  return (
    <div className="wx-taskpage">
      {/* Left (wide screens): your recent answers, this task first. */}
      <aside className="wx-rail wx-rail--left" aria-label={t('Your recent answers')}>
        {user && <RecentAnswers attempts={history.attempts} taskId={task.id} />}
        <UzToggle />
      </aside>

      {/* Centre: the question and the editor, like the exam paper. */}
      <div className="wx-taskpage__main">
        <nav className="w-crumbs">
          <Link to="/writing">{t('Writing')}</Link> <span aria-hidden="true">›</span> <span>{t(p.name)}</span>
        </nav>
        <TaskCard task={task} />

        <section className="card w-editor wx-editor">
          <div className="w-editor__top">
            <h2 className="wx-h2">
              <Icon name="pen" /> {t('Your answer')}
            </h2>
            <span className={`w-timer ${overTime ? 'is-over' : ''}`} title={t('Suggested time: {n} minutes', { n: p.minutes })}>
              <Icon name="clock" /> {fmt(elapsed)} <span className="muted">/ {p.minutes}:00</span>
            </span>
          </div>
          <textarea
            className="w-editor__area"
            value={text}
            onChange={onChange}
            disabled={checking}
            spellCheck={false}
            autoCorrect="off"
            autoCapitalize="sentences"
            rows={part === '1.1' ? 9 : part === '1.2' ? 14 : 18}
            placeholder={part === '1.1' ? 'Hi …,\n\n…\n\nTake care,\n…' : part === '1.2' ? 'Dear …,\n\nI am writing to …\n\nYours faithfully,\n…' : t('Start with your opinion, then give reasons and examples…')}
            aria-label={t('Your answer')}
          />
          <WordBar part={part} words={words} paragraphs={pre.paragraphs} />

          {/* Narrow screens: the live tips sit under the editor. */}
          <div className="wx-only-narrow">{hints}</div>

          {error && <p className="w-error">{error}</p>}

          {checking ? (
            <div className="w-checking" role="status">
              <div className="spinner" />
              <div>
                <strong>{t(STEPS[step])}</strong>
                <small className="muted">{t('This usually takes 15–30 seconds.')}</small>
              </div>
            </div>
          ) : user ? (
            <button type="button" className="btn btn--big w-editor__check" onClick={check} disabled={words < 5}>
              <Icon name="check" /> {t('Check my writing')}
            </button>
          ) : (
            // Guests can write; checking needs a free account. The draft stays on this device meanwhile.
            <Link className="btn btn--big w-editor__check" to={`/signup?next=${encodeURIComponent(pathname)}`}>
              {t('Create a free account to check it')}
            </Link>
          )}
          <p className="muted small w-editor__note">{t('Your text is saved on this device while you write.')}</p>
        </section>

        {task.sample && <SampleAnswer task={task} hideFirst />}
        {task.samples && <SamplePair task={task} hideFirst />}

        {task.other && (
          <Link className="w-other" to={`/writing/${task.other}/${task.id}`}>
            {task.other === '1.2' ? t('Same email, formal letter: Task 1.2 →') : t('Same email, letter to a friend: Task 1.1 →')}
          </Link>
        )}
      </div>

      {/* Right: mistakes & feedback while writing — live tips, the task checklist, your usual mistakes. */}
      <aside className="wx-taskpage__side" aria-label={t('Mistakes & feedback')}>
        <section className="wx-box wx-box--feedback">
          <h3 className="wx-box__title">
            <Icon name="spark" /> {t('Mistakes & feedback')}
          </h3>
          <div className="wx-only-wide">{hints || <p className="muted small wx-box__empty">{t('Tips appear here while you write: length, paragraphs, greeting, style.')}</p>}</div>
          <p className="muted small wx-box__empty">{t('Press “Check my writing” to get every mistake marked, better words and an estimated score.')}</p>
        </section>
        <Checklist task={task} />
        {user && <MistakesBox mistakes={history.mistakes} compact />}
      </aside>
    </div>
  );
}
