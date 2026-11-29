// /writing/words/:id — one topic pack. Learn: flip cards (word, level, register → meaning, Uzbek, example,
// collocations, "I know it"). Test: 10 quick questions — see the meaning, pick the word.
import { useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { useApp } from '../../../app/state.jsx';
import { useT } from '../../../i18n/index.js';
import { speak } from '../../../shared/lib/speech.js';
import { sfx } from '../../../shared/lib/sound.js';
import { shuffle } from '../../../shared/lib/steps.js';
import { findTerm } from '../../../shared/lib/text.js';
import useSaved from '../../words/components/useSaved.js';
import { UzToggle, useUz } from '../components/useUz.jsx';
import { getTask } from '../data/index.js';
import { findPack, LEVELS } from './data.js';
import { KNOWN_KEY, knownId, useStoredMap } from './useStored.js';
import { Badge, SaveStar } from './bits.jsx';
import '../writing.css';
import './words.css';

const TEST_SIZE = 10;
const say = (word) => speak(word.replace(/\(.*?\)/g, ''));

// Bold the word inside its example sentence.
function Highlight({ text, term }) {
  const hit = findTerm(text, term);
  if (!hit) return text;
  return (
    <>
      {text.slice(0, hit[0])}
      <b>{text.slice(hit[0], hit[1])}</b>
      {text.slice(hit[1])}
    </>
  );
}

function WordCard({ w, packId, saved, showStar, known, setKnown }) {
  const t = useT();
  const [uz] = useUz();
  const [flipped, setFlipped] = useState(false);
  const flip = () => {
    sfx('flip');
    setFlipped((f) => !f);
  };
  const stop = (fn) => (e) => {
    e.stopPropagation();
    fn();
  };
  return (
    <div
      className={`flip ww-flip ${flipped ? 'flip--on' : ''} ${known ? 'is-known' : ''}`}
      role="button"
      tabIndex={0}
      aria-pressed={flipped}
      onClick={flip}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && e.target === e.currentTarget && (e.preventDefault(), flip())}
    >
      <div className="flip__inner">
        <div className="flip__front">
          {known && (
            <span className="ww-flip__known" title={t('You know this word')}>
              ✓
            </span>
          )}
          <span className="ww-flip__badges">
            <Badge kind="level" value={w.level} />
            <Badge kind="register" value={w.register} />
          </span>
          <strong>{w.word}</strong>
          <small>{w.pos}</small>
          <span className="flip__hint">{t('tap to see the meaning')}</span>
        </div>
        <div className="flip__back">
          <div className="flip__top">
            <strong>{w.word}</strong>
            <span>
              <button type="button" className="icon-btn" title={t('Listen')} aria-label={t('Listen')} onClick={stop(() => say(w.word))}>
                🔊
              </button>
              {showStar && <SaveStar text={w.word} refId={`w-${packId}`} saved={saved} />}
            </span>
          </div>
          <p className="flip__meaning">{w.meaning}</p>
          {uz && (
            <p className="ww-flip__uz">
              <span className="ww-flip__uztag">O‘zb</span> {w.uz}
            </p>
          )}
          <p className="flip__example">
            “<Highlight text={w.example} term={w.word} />”
            <button type="button" className="icon-btn" title={t('Listen to the sentence')} aria-label={t('Listen to the sentence')} onClick={stop(() => speak(w.example))}>
              🔊
            </button>
          </p>
          <p className="ww-flip__colls">
            {w.collocations.map((c) => (
              <span key={c}>{c}</span>
            ))}
          </p>
          <button type="button" className={`ww-know ${known ? 'is-on' : ''}`} aria-pressed={known} onClick={stop(() => (sfx(known ? 'click' : 'correct'), setKnown(!known)))}>
            {known ? `✓ ${t('I know it')}` : `☐ ${t('I know it')}`}
          </button>
        </div>
      </div>
    </div>
  );
}

/** 10 questions: the meaning is shown, pick the right word out of 4. Right answers count as known. */
function PackTest({ pack, setKnown, onClose }) {
  const t = useT();
  const [uz] = useUz();
  const [seed, setSeed] = useState(0);
  const questions = useMemo(
    () =>
      shuffle(pack.words)
        .slice(0, TEST_SIZE)
        .map((w) => ({ w, options: shuffle([w, ...shuffle(pack.words.filter((x) => x !== w)).slice(0, 3)]) })),
    [pack, seed],
  );
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState(null);
  const [right, setRight] = useState(0);
  const q = questions[i];
  const done = i >= questions.length;

  function pick(o) {
    if (picked) return;
    const ok = o === q.w;
    sfx(ok ? 'correct' : 'wrong');
    setPicked(o);
    if (ok) {
      setRight((r) => r + 1);
      setKnown(knownId(pack.id, q.w.word), true);
    }
  }
  function next() {
    setPicked(null);
    setI((n) => n + 1);
  }
  function again() {
    setSeed((s) => s + 1);
    setI(0);
    setRight(0);
    setPicked(null);
  }

  if (done)
    return (
      <section className="card ww-test ww-test--end">
        <p className="ww-test__score">
          {right >= 8 ? '🏆' : right >= 5 ? '👍' : '💪'} {t('{a} of {b} right', { a: right, b: questions.length })}
        </p>
        <p className="muted">{t('Words you got right are marked as known.')}</p>
        <div className="ww-test__actions">
          <button type="button" className="btn" style={{ background: pack.color }} onClick={again}>
            ↻ {t('Test again')}
          </button>
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            🗂️ {t('Back to the cards')}
          </button>
        </div>
      </section>
    );

  return (
    <section className="card ww-test">
      <div className="ww-test__top">
        <small>
          {t('{a} of {b}', { a: i + 1, b: questions.length })} · ⭐ {right}
        </small>
        <div className="ww-meter ww-meter--thin">
          <span style={{ width: `${(i / questions.length) * 100}%` }} />
        </div>
      </div>
      <p className="ww-test__ask">{t('Which word means…')}</p>
      <p className="ww-test__meaning">“{uz ? q.w.uz : q.w.meaning}”</p>
      <div className="ww-test__opts">
        {q.options.map((o) => {
          const state = !picked ? '' : o === q.w ? 'is-right' : o === picked ? 'is-wrong' : 'is-dim';
          return (
            <button key={o.word} type="button" className={`st-opt ${state}`} onClick={() => pick(o)} disabled={!!picked}>
              {o.word}
            </button>
          );
        })}
      </div>
      {picked && (
        <div className="ww-test__after">
          <p>
            “<Highlight text={q.w.example} term={q.w.word} />”
          </p>
          <button type="button" className="btn" style={{ background: pack.color }} onClick={next}>
            {i + 1 >= questions.length ? t('See results') : t('Next')} →
          </button>
        </div>
      )}
    </section>
  );
}

export default function WordPack() {
  const t = useT();
  const { id } = useParams();
  const { user } = useApp();
  const saved = useSaved();
  const [known, setKnown] = useStoredMap(KNOWN_KEY);
  const [level, setLevel] = useState('all');
  const [mode, setMode] = useState('learn');
  const pack = findPack(id);
  if (!pack) return <Navigate to="/writing/words" replace />;
  const isKnown = (w) => !!known[knownId(pack.id, w.word)];
  const knownCount = pack.words.filter(isKnown).length;
  const shown = pack.words.filter((w) => (level === 'all' ? true : level === 'learn' ? !isKnown(w) : w.level === level));
  const tasks = pack.tasks.map((x) => getTask(x.part, x.id)).filter(Boolean);
  const filters = [['all', t('All'), pack.words.length], ...LEVELS.map((l) => [l, l, pack.words.filter((w) => w.level === l).length]), ['learn', `📌 ${t('To learn')}`, pack.words.length - knownCount]];

  return (
    <div className="w-page ww-page" style={{ '--c': pack.color }}>
      <nav className="section-crumbs">
        <Link to="/writing">✍️ {t('Writing')}</Link> <span aria-hidden="true">›</span> <Link to="/writing/words">📚 {t('Words')}</Link>{' '}
        <span aria-hidden="true">›</span> <span>{t(pack.title)}</span>
      </nav>

      <section className="ww-packhero">
        <span className="ww-packhero__emoji" aria-hidden="true">
          {pack.emoji}
        </span>
        <div className="ww-packhero__text">
          <h1>{t(pack.title)}</h1>
          <p>{t(pack.intro)}</p>
          <div className="ww-packhero__progress">
            <div className="ww-meter" role="progressbar" aria-valuemin={0} aria-valuemax={pack.words.length} aria-valuenow={knownCount}>
              <span style={{ width: `${(knownCount / pack.words.length) * 100}%` }} />
            </div>
            <small>{t('{a} of {b} words known', { a: knownCount, b: pack.words.length })}</small>
          </div>
        </div>
        <div className="ww-seg ww-packhero__mode" role="group" aria-label={t('Mode')}>
          <button type="button" className={mode === 'learn' ? 'is-on' : ''} aria-pressed={mode === 'learn'} onClick={() => (sfx('click'), setMode('learn'))}>
            🗂️ {t('Learn')}
          </button>
          <button type="button" className={mode === 'test' ? 'is-on' : ''} aria-pressed={mode === 'test'} onClick={() => (sfx('click'), setMode('test'))}>
            🎯 {t('Test yourself')}
          </button>
        </div>
      </section>

      {mode === 'test' ? (
        <PackTest pack={pack} setKnown={(k, v) => setKnown(k, v)} onClose={() => setMode('learn')} />
      ) : (
        <>
          <div className="ww-bar">
            <div className="ww-chips" role="group" aria-label={t('Level')}>
              {filters.map(([k, label, n]) => (
                <button key={k} type="button" className={level === k ? 'is-on' : ''} aria-pressed={level === k} onClick={() => (sfx('click'), setLevel(k))} disabled={!n && k !== 'all'}>
                  {label} <small>{n}</small>
                </button>
              ))}
            </div>
            <UzToggle />
          </div>
          <p className="muted small ww-legend">
            <Badge kind="register" value="formal" /> {t('for emails to a company or a manager')} · <Badge kind="register" value="informal" /> {t('for emails to a friend')} ·{' '}
            <Badge kind="register" value="neutral" /> {t('fine in both')}
          </p>

          {shown.length ? (
            <div className="flip-grid">
              {shown.map((w) => (
                <WordCard key={w.word} w={w} packId={pack.id} saved={saved} showStar={!!user} known={isKnown(w)} setKnown={(v) => setKnown(knownId(pack.id, w.word), v || undefined)} />
              ))}
            </div>
          ) : (
            <p className="card ww-empty">🎉 {t('You know every word in this pack! Test yourself to be sure.')}</p>
          )}
        </>
      )}

      {tasks.length > 0 && (
        <section className="card ww-use">
          <h3>✍️ {t('Use these words in a real task')}</h3>
          <div className="ww-use__list">
            {tasks.map((task) => (
              <Link key={`${task.part}-${task.id}`} to={`/writing/${task.part}/${task.id}`} className="ww-use__task">
                <span aria-hidden="true">{task.emoji}</span>
                <span>
                  <strong>{task.title}</strong>
                  <small>{t(task.part === '2' ? 'Part 2' : `Task ${task.part}`)}</small>
                </span>
                <span className="arrow" aria-hidden="true">
                  →
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
