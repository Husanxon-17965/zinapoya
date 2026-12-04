// 13 · My mistakes: every sentence the AI corrected, grouped (Grammar / Words / Sounds / Fluency).
// The fix-it drill asks the student to SAY the right sentence; right three times in a row → "Fixed".
// "Fixed" marks are saved bookmarks (useMistakes), so they follow the student to any device.
import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useT } from '../../../i18n/index.js';
import { listenOnce, recognitionSupported, speak, stopSpeaking } from '../../../shared/lib/speech.js';
import { shuffle } from '../../../shared/lib/steps.js';
import { sfx } from '../../../shared/lib/sound.js';
import { Button, IconButton, PartTag } from '../../speaking/ui/controls.jsx';
import SpIcon from '../../speaking/ui/Icon.jsx';
import { useMistakes } from '../components/useMistakes.js';
import { GROUPS, saidRight } from '../lib/mistakes.js';
import './mistakes.css';

const DRILL_SIZE = 8; // about 5 minutes
const IN_A_ROW = 3;

// How many times in a row each mistake was right (this browser).
const ROW_KEY = 'zp_mistake_row';
function readRows() {
  try {
    return JSON.parse(localStorage.getItem(ROW_KEY)) || {};
  } catch {
    return {};
  }
}
function setRow(key, n) {
  const map = readRows();
  if (n) map[key] = n;
  else delete map[key];
  try {
    localStorage.setItem(ROW_KEY, JSON.stringify(map));
  } catch {
    /* ignore */
  }
  return n;
}

const shortDate = (d) => (d ? new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) : '');
const groupName = (id) => GROUPS.find((g) => g.id === id)?.name || 'Grammar';

export default function Mistakes() {
  const t = useT();
  const { ready, all, todo, done, setMastered } = useMistakes();
  const [group, setGroup] = useState('all');
  const [drill, setDrill] = useState(null);

  if (drill) {
    return (
      <div className="mk">
        <Drill
          items={drill}
          onClose={() => setDrill(null)}
          onRight={(m) => {
            const n = setRow(m.key, (readRows()[m.key] || 0) + 1);
            if (n >= IN_A_ROW) {
              setRow(m.key, 0);
              setMastered(m.key, true);
              return true;
            }
            return false;
          }}
          onWrong={(m) => setRow(m.key, 0)}
        />
      </div>
    );
  }

  const weekAgo = Date.now() - 7 * 86400000;
  const fixedWeek = done.filter((m) => m.fixedAt && new Date(m.fixedAt).getTime() >= weekAgo).length;
  const common = [...todo].sort((a, b) => b.times - a.times)[0];
  const list = todo.filter((m) => group === 'all' || m.group === group);
  const count = (id) => todo.filter((m) => m.group === id).length;

  return (
    <div className="mk">
      <div className="mk__top">
        <div className="mk__intro">
          <h1 className="sp-h1">{t('My mistakes')}</h1>
          <p className="mk-muted">{t('Every mistake from your answers is saved here. Say one right three times in a row and it moves to “Fixed”.')}</p>
          {ready && all.length > 0 && (
            <div className="mk-stats">
              <div className="mk-stat mk-stat--rose">
                <b className="sp-num">{todo.length}</b>
                <small>{t('to review')}</small>
              </div>
              <div className="mk-stat mk-stat--amber">
                <b className="sp-num">{fixedWeek}</b>
                <small>{t('fixed this week')}</small>
              </div>
              {common && (
                <div className="mk-stat mk-stat--wide">
                  <b>{common.better}</b>
                  <small>{t('your most common one')}</small>
                </div>
              )}
            </div>
          )}
        </div>
        {ready && todo.length > 0 && (
          <div className="mk-drill">
            <p className="mk-drill__kicker">{t('Fix-it drill')}</p>
            <p className="mk-drill__title">{t('5 minutes, made only from your own mistakes')}</p>
            <Button kind="secondary" icon="arrow-right" iconSide="right" className="mk-drill__go" onClick={() => setDrill(shuffle(todo).slice(0, DRILL_SIZE))}>
              {t('Start drill')}
            </Button>
          </div>
        )}
      </div>

      {!ready && <div className="spinner" />}

      {ready && all.length === 0 && (
        <div className="mk-empty sp-card">
          <SpIcon name="sparkle" size={28} />
          <p>{t('No mistakes yet. When the AI marks your answers, every correction is collected here so you can practise it.')}</p>
          <Button to="/speaking">{t('Start practising')}</Button>
        </div>
      )}

      {ready && all.length > 0 && (
        <div className="mk__body">
          <div className="mk__main">
            <div className="mk-chips" role="group" aria-label={t('Show')}>
              {[{ id: 'all', name: 'All', tone: 'green' }, ...GROUPS].map((g) => {
                const n = g.id === 'all' ? todo.length : count(g.id);
                if (g.id !== 'all' && !n) return null;
                return (
                  <button key={g.id} type="button" className={`mk-chip mk-chip--${g.tone} ${group === g.id ? 'is-on' : ''}`} aria-pressed={group === g.id} onClick={() => setGroup(g.id)}>
                    <span className="mk-chip__dot" aria-hidden="true" />
                    {t(g.name)} <small>{n}</small>
                  </button>
                );
              })}
            </div>

            {list.length === 0 && <p className="mk-muted">{t('Nothing left to review here. Well done!')}</p>}
            <div className="mk-list">
              {list.map((m) => (
                <MistakeCard key={m.key} m={m} onPractise={() => setDrill([m])} onFixed={() => setMastered(m.key, true)} />
              ))}
            </div>
          </div>

          <aside className="mk-side sp-card">
            <h2 className="sp-h4">{t('Fixed recently')}</h2>
            {done.length === 0 ? (
              <p className="mk-muted sp-body-s">{t('Mistakes you fix appear here.')}</p>
            ) : (
              <ul className="mk-fixed">
                {done.slice(0, 8).map((m) => (
                  <li key={m.key}>
                    <span className="mk-fixed__tick" aria-hidden="true">
                      <SpIcon name="check" size={13} />
                    </span>
                    <span className="mk-fixed__text">
                      “{m.original}” → “{m.better}”
                    </span>
                    <button type="button" className="mk-fixed__undo" onClick={() => setMastered(m.key, false)}>
                      {t('Review again')}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}

function MistakeCard({ m, onPractise, onFixed }) {
  const t = useT();
  const tone = GROUPS.find((g) => g.id === m.group)?.tone || 'rose';
  return (
    <article className={`mk-card sp-card mk-card--${tone}`}>
      <div className="mk-card__body">
        <p className="mk-card__meta">
          <span className={`mk-tag mk-tag--${tone}`}>{t(groupName(m.group))}</span>
          {m.part && <PartTag part={m.part} />}
          <span>{shortDate(m.date)}</span>
        </p>
        <p className="mk-card__pair">
          <del>{m.original}</del> <span aria-hidden="true">→</span> <ins>{m.better}</ins>
          <IconButton icon="speaker" label={t('Listen')} size={30} kind="ghost" onClick={() => speak(m.better)} />
        </p>
        {m.why && <p className="mk-muted sp-body-s">{m.why}</p>}
      </div>
      <div className="mk-card__side">
        {m.times > 1 && (
          <span className="mk-card__times sp-num" title={t('Times you made this mistake')}>
            ×{m.times}
          </span>
        )}
        <Button kind="secondary" className="mk-card__go" onClick={onPractise}>
          {t('Practise')}
        </Button>
        <IconButton icon="check" label={t('I’ve fixed this one')} size={40} onClick={onFixed} />
      </div>
    </article>
  );
}

/** The fix-it drill: see the wrong sentence, say the right one (or show it), next. */
function Drill({ items, onClose, onRight, onWrong }) {
  const t = useT();
  const [i, setI] = useState(0);
  const [state, setState] = useState(''); // '' | listening | right | wrong | shown
  const [heard, setHeard] = useState('');
  const [score, setScore] = useState(0);
  const [moved, setMoved] = useState(0);
  const [error, setError] = useState('');
  const listenRef = useRef(null);
  const m = items[i];
  const canListen = recognitionSupported();
  const rows = m ? readRows()[m.key] || 0 : 0;

  if (!m) {
    return (
      <div className="mk-dr sp-card mk-dr--end">
        <SpIcon name="star" size={36} />
        <h1 className="sp-h2">{t('Drill finished!')}</h1>
        <p>{t('You got {a} of {b} right.', { a: score, b: items.length })}</p>
        {moved > 0 && <p className="mk-good">{t('{n} moved to “Fixed”.', { n: moved })}</p>}
        <Button onClick={onClose}>{t('Back to my mistakes')}</Button>
      </div>
    );
  }

  function finish(right) {
    if (right) {
      setScore((s) => s + 1);
      if (onRight(m)) setMoved((n) => n + 1);
      sfx('correct');
    } else {
      onWrong(m);
      sfx('wrong');
    }
  }

  async function say() {
    if (state === 'listening') {
      listenRef.current?.stop();
      return;
    }
    stopSpeaking();
    setError('');
    setState('listening');
    const l = listenOnce({ timeoutMs: 9000 });
    listenRef.current = l;
    try {
      const guesses = await l.result;
      const ok = guesses.some((g) => saidRight(g, m.better));
      setHeard(guesses[0] || '');
      setState(ok ? 'right' : 'wrong');
      finish(ok);
    } catch (e) {
      setError(e.message);
      setState('');
    }
  }

  function next() {
    setI(i + 1);
    setState('');
    setHeard('');
    setError('');
  }

  const answered = state === 'right' || state === 'wrong' || state === 'shown-done';

  return (
    <div className="mk-dr sp-card">
      <div className="mk-dr__top">
        <p className="mk-dr__kicker">
          {t('Fix-it drill')} · {i + 1} / {items.length}
        </p>
        <IconButton icon="close" label={t('Stop the drill')} onClick={onClose} />
      </div>
      <div className="mk-dr__bar" aria-hidden="true">
        <span style={{ width: `${(i / items.length) * 100}%` }} />
      </div>

      <p className="mk-muted">{t('This is wrong. Say the right sentence out loud.')}</p>
      <p className="mk-dr__wrong">
        <del>{m.original}</del>
      </p>
      {m.why && <p className="mk-dr__hint">💡 {m.why}</p>}

      {(state === 'right' || state === 'wrong' || state.startsWith('shown')) && (
        <div className={`mk-dr__answer ${state === 'right' ? 'is-right' : state === 'wrong' ? 'is-wrong' : ''}`}>
          {state === 'right' && <p className="mk-dr__verdict">✓ {t('Correct!')}</p>}
          {state === 'wrong' && (
            <p className="mk-dr__verdict">
              {t('Not quite. We heard:')} “{heard || '…'}”
            </p>
          )}
          <p className="mk-dr__right">
            <ins>{m.better}</ins>
            <IconButton icon="speaker" label={t('Listen')} size={34} kind="ghost" onClick={() => speak(m.better)} />
          </p>
          {state === 'right' && <p className="mk-muted sp-body-s">{t('Right {n} of {total} times in a row.', { n: Math.min(rows, IN_A_ROW) || IN_A_ROW, total: IN_A_ROW })}</p>}
        </div>
      )}
      {error && <p className="notice notice--warn">{error}</p>}

      <div className="mk-dr__btns">
        {!answered && state !== 'shown' && (
          <>
            {canListen && (
              <Button kind="voice" icon="mic" onClick={say} className={state === 'listening' ? 'is-listening' : ''}>
                {state === 'listening' ? t('Listening… speak now') : t('Say it')}
              </Button>
            )}
            <Button kind="secondary" onClick={() => setState('shown')} disabled={state === 'listening'}>
              {t('Show the right sentence')}
            </Button>
          </>
        )}
        {state === 'shown' && (
          <>
            <Button
              onClick={() => {
                finish(true);
                setState('shown-done');
              }}
            >
              {t('I knew it')}
            </Button>
            <Button
              kind="secondary"
              onClick={() => {
                finish(false);
                setState('shown-done');
              }}
            >
              {t('Not yet')}
            </Button>
          </>
        )}
        {(answered || state === 'shown-done') && (
          <>
            {state === 'wrong' && canListen && (
              <Button kind="secondary" icon="refresh" onClick={() => setState('')}>
                {t('Try again')}
              </Button>
            )}
            <Button icon="arrow-right" iconSide="right" onClick={next}>
              {i + 1 < items.length ? t('Next') : t('Finish')}
            </Button>
          </>
        )}
      </div>
      {!canListen && <p className="mk-muted sp-body-s">{t('Your browser cannot listen, so check yourself: say it, then show the answer.')}</p>}
    </div>
  );
}
