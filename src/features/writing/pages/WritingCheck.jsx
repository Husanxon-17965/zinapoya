import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../../../shared/lib/api.js';
import { useApp } from '../../../app/state.jsx';
import { useT } from '../../../i18n/index.js';
import Icon from '../../../shared/components/Icon.jsx';
import { PARTS, PART_KEYS, countWords } from '../rules.js';
import { PART_COLORS } from '../components/TaskCard.jsx';
import WordBar from '../components/WordBar.jsx';
import { refreshHistory } from '../components/Rails.jsx';
import { fileKind, pdfForUpload, readTextFile } from '../lib/fileText.js';
import '../writing.css';
import '../writing-ui.css';

const DRAFT = 'zp_wcheck_draft';
// Photos, PDF, Word (.docx) and plain text.
const ACCEPT = 'image/*,.pdf,application/pdf,.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document,.txt,text/plain,.doc';
const STEPS = ['Reading your text…', 'Checking grammar and words…', 'Comparing with the official criteria…', 'Writing a model answer…', 'Almost done…'];

/** Photo → small JPEG (longest side 1600 px) as base64, so uploads stay fast on phones. */
async function shrink(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = () => reject(new Error('This file is not a photo we can read.'));
      i.src = url;
    });
    const scale = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const data = canvas.toDataURL('image/jpeg', 0.85).split(',')[1];
    return { mime: 'image/jpeg', data };
  } finally {
    URL.revokeObjectURL(url);
  }
}

function readDraft() {
  try {
    return JSON.parse(localStorage.getItem(DRAFT)) || {};
  } catch {
    return {};
  }
}

/**
 * "Check an essay": any text from anywhere (a class test, a book, a photo of handwriting).
 * The student picks the part, adds the task if they have it, and gets the same feedback as on our tasks,
 * plus an AI model answer for that task.
 */
export default function WritingCheck() {
  const t = useT();
  const navigate = useNavigate();
  const { state, pathname } = useLocation();
  const { user } = useApp();
  const [draft] = useState(readDraft);
  const [part, setPart] = useState(state?.part || draft.part || '1.2');
  const [task, setTask] = useState(state?.task ?? draft.task ?? '');
  const [text, setText] = useState(state?.text ?? draft.text ?? '');
  const [reading, setReading] = useState(''); // 'task' | 'essay' while a photo is read
  const [ocrNote, setOcrNote] = useState('');
  const [checking, setChecking] = useState(false);
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const essayInput = useRef(null);
  const taskInput = useRef(null);
  const cameraInput = useRef(null);
  const words = countWords(text);

  useEffect(() => {
    const id = setTimeout(() => {
      try {
        localStorage.setItem(DRAFT, JSON.stringify({ part, task, text }));
      } catch {
        /* storage blocked */
      }
    }, 800);
    return () => clearTimeout(id);
  }, [part, task, text]);

  useEffect(() => {
    if (!checking) return undefined;
    setStep(0);
    const s = setInterval(() => setStep((n) => Math.min(n + 1, STEPS.length - 1)), 5000);
    return () => clearInterval(s);
  }, [checking]);

  // Any file: Word / text are read here; PDFs and photos are read by the AI (handwriting too).
  async function readFiles(files, kind) {
    const list = [...files];
    if (!list.length) return;
    setError('');
    setOcrNote('');
    const kinds = list.map(fileKind);
    if (kinds.includes('doc')) {
      setError(t('Old .doc files cannot be opened. Save it as .docx or PDF, or copy and paste the text.'));
      return;
    }
    if (kinds.some((k) => !k)) {
      setError(t('Use a photo, a PDF, a Word (.docx) or a .txt file.'));
      return;
    }
    setReading(kind);
    try {
      const textFile = list.find((f) => ['docx', 'txt'].includes(fileKind(f)));
      if (textFile) {
        const got = await readTextFile(textFile);
        if (!got) throw new Error(t('This file has no text in it.'));
        if (kind === 'task') setTask(got.slice(0, 2000));
        else setText(got.slice(0, 6000));
        return;
      }
      const pdf = list.find((f) => fileKind(f) === 'pdf');
      const images = pdf ? [await pdfForUpload(pdf)] : await Promise.all(list.filter((f) => fileKind(f) === 'image').slice(0, 4).map(shrink));
      const r = await api.writing.readPhoto(images, kind);
      if (r.legible === 'no' || !r.text) throw new Error(r.note || t('We could not read this file. Try a clearer, brighter photo.'));
      if (kind === 'task') setTask(r.text);
      else {
        setText(r.text);
        setOcrNote(r.note || t('Check the text below: fix any word the AI read wrongly, then press Check.'));
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setReading('');
    }
  }

  async function check() {
    setChecking(true);
    setError('');
    try {
      const first = task.trim().split('\n').find((l) => l.trim()) || '';
      const { attempt } = await api.writing.check({
        part,
        text,
        task: { id: 'custom', title: first.slice(0, 80) || t('My essay'), context: '', input: task.trim(), instruction: '', points: [], genre: null },
        mode: 'quick',
      });
      try {
        localStorage.removeItem(DRAFT);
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

  return (
    <div className="w-page wx-check">
      <nav className="w-crumbs">
        <Link to="/writing">{t('Writing')}</Link> <span aria-hidden="true">›</span> <span>{t('Check an essay')}</span>
      </nav>
      <header className="wx-hero">
        <div>
          <h1>{t('Check an essay')}</h1>
          <p className="muted">{t('Paste, upload or photograph any email or essay — from class, a book or a mock exam. You get an estimated band, every mistake marked, better words and a model answer.')}</p>
        </div>
      </header>

      <ol className="wx-steps">
        <li className="card wx-step">
          <span className="wx-step__n">1</span>
          <div className="wx-step__body">
            <h2>{t('Which task is it?')}</h2>
            <div className="wx-partpick" role="radiogroup">
              {PART_KEYS.map((k) => (
                <button key={k} type="button" role="radio" aria-checked={part === k} className={part === k ? 'is-on' : ''} style={{ '--wc': PART_COLORS[k] }} onClick={() => setPart(k)}>
                  <strong>{t(PARTS[k].name)}</strong>
                  <small>
                    {t(PARTS[k].kind)} · {k === '1.1' ? t('about 50 words') : t('{a}–{b} words', { a: PARTS[k].min, b: PARTS[k].max })}
                  </small>
                </button>
              ))}
            </div>
          </div>
        </li>

        <li className="card wx-step">
          <span className="wx-step__n">2</span>
          <div className="wx-step__body">
            <div className="wx-step__row">
              <h2>
                {t('The task')} <small className="muted">({t('optional, but the mark is more exact with it')})</small>
              </h2>
              <button type="button" className="btn btn--ghost btn--small" onClick={() => taskInput.current?.click()} disabled={!!reading || !user}>
                <Icon name="upload" /> {reading === 'task' ? t('Reading…') : t('Upload the task')}
              </button>
              <input ref={taskInput} type="file" accept={ACCEPT} hidden onChange={(e) => (readFiles(e.target.files, 'task'), (e.target.value = ''))} />
            </div>
            <textarea
              className="wx-input"
              rows={4}
              value={task}
              onChange={(e) => setTask(e.target.value.slice(0, 2000))}
              placeholder={part === '2' ? t('Paste the question, e.g. “Some people think… Write a forum post giving your opinion.”') : t('Paste the email you had to answer and the instruction.')}
            />
          </div>
        </li>

        <li className="card wx-step">
          <span className="wx-step__n">3</span>
          <div className="wx-step__body">
            <div className="wx-step__row">
              <h2>{t('The essay')}</h2>
              <div className="wx-step__btns">
                <button type="button" className="btn btn--ghost btn--small" onClick={() => essayInput.current?.click()} disabled={!!reading || !user}>
                  <Icon name="upload" /> {reading === 'essay' ? t('Reading…') : t('Upload a file')}
                </button>
                <button type="button" className="btn btn--ghost btn--small wx-only-touch" onClick={() => cameraInput.current?.click()} disabled={!!reading || !user}>
                  <Icon name="camera" /> {t('Take a photo')}
                </button>
              </div>
              <input ref={essayInput} type="file" accept={ACCEPT} multiple hidden onChange={(e) => (readFiles(e.target.files, 'essay'), (e.target.value = ''))} />
              <input ref={cameraInput} type="file" accept="image/*" capture="environment" hidden onChange={(e) => (readFiles(e.target.files, 'essay'), (e.target.value = ''))} />
            </div>
            {ocrNote && <p className="w-hint w-hint--info">{ocrNote}</p>}
            <textarea
              className="wx-input wx-input--essay"
              rows={part === '1.1' ? 8 : part === '1.2' ? 12 : 16}
              value={text}
              onChange={(e) => {
                setText(e.target.value.slice(0, 6000));
                setError('');
              }}
              disabled={checking || reading === 'essay'}
              spellCheck={false}
              placeholder={t('Paste or type the text here, or upload a Word file, a PDF or photos (handwriting works, up to 4 pages).')}
              aria-label={t('The essay')}
            />
            <WordBar part={part} words={words} paragraphs={text.split(/\n\s*\n/).filter((p) => p.trim()).length} />
          </div>
        </li>
      </ol>

      {error && <p className="w-error">{error}</p>}
      {checking ? (
        <div className="w-checking" role="status">
          <div className="spinner" />
          <div>
            <strong>{t(STEPS[step])}</strong>
            <small className="muted">{t('This usually takes 20–40 seconds.')}</small>
          </div>
        </div>
      ) : user ? (
        <button type="button" className="btn btn--big wx-check__go" onClick={check} disabled={words < 5 || !!reading}>
          <Icon name="check" /> {t('Check this essay')}
        </button>
      ) : (
        <Link className="btn btn--big wx-check__go" to={`/signup?next=${encodeURIComponent(pathname)}`}>
          {t('Create a free account to check it')}
        </Link>
      )}
      <p className="muted small">{t('Scores are AI estimates using the official UzBMB criteria, not official results.')}</p>

      <aside className="wx-check__side" aria-label={t('What you get')}>
        <GetList />
      </aside>
    </div>
  );
}

/** What the check gives back: the three colours and the rest, so students know what to expect. */
export function GetList() {
  const t = useT();
  return (
    <section className="wx-box wx-box--get">
      <h3 className="wx-box__title">
        <Icon name="spark" /> {t('What you get')}
      </h3>
      <ul className="wx-get">
        <li>
          <span className="wx-key wx-key--bad">{t('Red')}</span> {t('mistakes, each with the correction and why')}
        </li>
        <li>
          <span className="wx-key wx-key--weak">{t('Yellow')}</span> {t('weak or repeated words, with better words')}
        </li>
        <li>
          <span className="wx-key wx-key--good">{t('Green')}</span> {t('strong words, phrases and structures')}
        </li>
        <li>
          <Icon name="chart" /> {t('an estimated score with a reason for each criterion')}
        </li>
        <li>
          <Icon name="flag" /> {t('the 3 most useful things to improve')}
        </li>
        <li>
          <Icon name="doc" /> {t('a model answer for the same task')}
        </li>
      </ul>
    </section>
  );
}
