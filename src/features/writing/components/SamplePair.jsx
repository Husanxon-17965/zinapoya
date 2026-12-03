import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useT } from '../../../i18n/index.js';
import { useApp } from '../../../app/state.jsx';
import { api } from '../../../shared/lib/api.js';
import { countWords } from '../rules.js';
import { taskForServer } from '../data/index.js';
import Icon from '../../../shared/components/Icon.jsx';
import { useUz } from './useUz.jsx';
import { KINDS, kindOf } from './kinds.js';

export const LEVELS = [
  ['b', 'B1–B2'],
  ['c1', 'C1'],
];

// Explanations are saved on the server; this keeps them for the open tab too (no second request).
const memo = new Map();
const memoKey = (task, level) => `${task.id}|${task.part}|${level}`;

/**
 * The two sample answers of a bank task (B1–B2 and C1) with a level switch.
 * hideFirst: closed until the student asks (on the writing screen, so they try first).
 * explain: show the "Explain this answer" teacher notes inline.
 */
export default function SamplePair({ task, hideFirst = false, explain = true, title = 'Sample answers' }) {
  const t = useT();
  const [open, setOpen] = useState(!hideFirst);
  const [level, setLevel] = useState('b');
  const samples = task?.samples;
  if (!samples?.b && !samples?.c1) return null;
  const s = samples[level] || samples.b || samples.c1;
  return (
    <section className="card wx-samples">
      <header className="wx-samples__head">
        <h2 className="wx-h2">
          <Icon name="doc" /> {t(title)}
        </h2>
        {open && (
          <div className="wx-seg" role="tablist" aria-label={t('Level')}>
            {LEVELS.map(([k, label]) => (
              <button key={k} type="button" role="tab" aria-selected={level === k} className={level === k ? 'is-on' : ''} onClick={() => setLevel(k)}>
                {label}
              </button>
            ))}
          </div>
        )}
      </header>
      {!open ? (
        <div className="wx-samples__closed">
          <p className="muted">{t('Write your own answer first, then compare it with a B1–B2 and a C1 answer.')}</p>
          <button type="button" className="btn btn--ghost btn--small" onClick={() => setOpen(true)}>
            {t('Show sample answers')}
          </button>
        </div>
      ) : explain ? (
        <ExplainedSample key={`${task.id}-${task.part}-${level}`} task={task} level={level} text={s.text} other={samples[level === 'b' ? 'c1' : 'b']?.text || ''} />
      ) : (
        <>
          <div className="wx-sampletext">{s.text}</div>
          <p className="muted small">{t('{n} words', { n: countWords(s.text) })}</p>
        </>
      )}
    </section>
  );
}

/** A sample answer + (on request) the AI teacher's notes: band, paragraph plan, highlighted good language, phrases to borrow. */
export function ExplainedSample({ task, level, text, other = '', autoload = false }) {
  const t = useT();
  const { user } = useApp();
  const [uz] = useUz();
  const [notes, setNotes] = useState(() => memo.get(memoKey(task, level)) || null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [picked, setPicked] = useState(null);
  const [show, setShow] = useState('all');

  async function load() {
    setBusy(true);
    setError('');
    try {
      const { notes: n } = await api.writing.explainSample({ task: taskForServer(task), part: task.part, level, text, other });
      memo.set(memoKey(task, level), n);
      setNotes(n);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  // Open straight away on the Samples page when asked.
  useEffect(() => {
    if (autoload && user && !memo.get(memoKey(task, level))) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pieces = useMemo(() => {
    const marks = (notes?.highlights || []).filter((h) => show === 'all' || h.kind === show);
    const out = [];
    let pos = 0;
    marks.forEach((m) => {
      if (m.start < pos) return;
      if (m.start > pos) out.push({ text: text.slice(pos, m.start) });
      out.push({ text: text.slice(m.start, m.end), mark: m });
      pos = m.end;
    });
    if (pos < text.length) out.push({ text: text.slice(pos) });
    return out;
  }, [notes, text, show]);

  const kindsUsed = notes ? Object.keys(KINDS).filter((k) => notes.highlights.some((h) => h.kind === k)) : [];
  const paragraphs = text.split(/\n\s*\n/).length;

  return (
    <div className="wx-explained">
      {notes && (
        <div className="wx-explained__verdict">
          <span className="wx-bandpill">
            ≈ {notes.band}/{notes.max}
            <small>{t(notes.band_label)}</small>
          </span>
          <p>{uz ? notes.verdict_uz || notes.verdict : notes.verdict}</p>
        </div>
      )}

      {notes && kindsUsed.length > 1 && (
        <div className="wx-chips" role="group" aria-label={t('Show')}>
          <button type="button" className={`wx-chip ${show === 'all' ? 'is-on' : ''}`} onClick={() => setShow('all')}>
            {t('All')}
          </button>
          {kindsUsed.map((k) => (
            <button key={k} type="button" className={`wx-chip ${KINDS[k].cls} ${show === k ? 'is-on' : ''}`} onClick={() => setShow(k)}>
              <i aria-hidden="true" /> {t(KINDS[k].short)}
            </button>
          ))}
        </div>
      )}

      <div className="wx-sampletext">
        {pieces.map((p, i) =>
          p.mark ? (
            <button
              key={i}
              type="button"
              className={`wx-hl ${kindOf(p.mark.kind).cls} ${picked === p.mark ? 'is-on' : ''}`}
              onClick={() => setPicked(picked === p.mark ? null : p.mark)}
            >
              {p.text}
            </button>
          ) : (
            <span key={i}>{p.text}</span>
          ),
        )}
      </div>
      {picked && (
        <div className={`wx-note ${kindOf(picked.kind).cls}`} role="status">
          <small>{t(kindOf(picked.kind).label)}</small>
          <p>
            <strong>“{picked.quote}”</strong> — {uz ? picked.why_uz || picked.why : picked.why}
          </p>
        </div>
      )}
      <p className="muted small">
        {t('{n} words', { n: countWords(text) })} · {t('{n} paragraphs', { n: paragraphs })}
      </p>

      {!notes &&
        (user ? (
          <button type="button" className="btn wx-explainbtn" onClick={load} disabled={busy}>
            <Icon name="spark" /> {busy ? t('The teacher is reading it…') : t('Explain this answer')}
          </button>
        ) : (
          <Link className="btn btn--ghost wx-explainbtn" to="/signup">
            {t('Create a free account to see the teacher’s notes')}
          </Link>
        ))}
      {error && <p className="w-error">{error}</p>}

      {notes && (
        <div className="wx-explained__grid">
          {notes.outline?.length > 0 && (
            <div className="wx-panel">
              <h3>{t('Paragraph plan')}</h3>
              <ol className="wx-outline">
                {notes.outline.map((o, i) => (
                  <li key={i}>{uz ? o.role_uz || o.role : o.role}</li>
                ))}
              </ol>
            </div>
          )}
          {notes.steal?.length > 0 && (
            <div className="wx-panel">
              <h3>{t('Phrases to borrow')}</h3>
              <ul className="wx-steal">
                {notes.steal.map((x, i) => (
                  <li key={i}>
                    <strong>{x.phrase}</strong>
                    <small className="muted">{x.use}</small>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {notes.compare?.length > 0 && (
            <div className="wx-panel wx-panel--wide wx-panel--compare">
              <h3>{t('B1–B2 vs C1: what makes the difference')}</h3>
              <ul className="wx-tips">
                {notes.compare.map((x, i) => (
                  <li key={i}>{uz ? x.text_uz || x.text : x.text}</li>
                ))}
              </ul>
            </div>
          )}
          {notes.next_level?.length > 0 && (
            <div className="wx-panel wx-panel--wide">
              <h3>{level === 'c1' ? t('What you can borrow first') : t('How to push it to C1')}</h3>
              <ul className="wx-tips">
                {notes.next_level.map((x, i) => (
                  <li key={i}>{uz ? x.text_uz || x.text : x.text}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
