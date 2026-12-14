// Picture detective, new look (classic game "detective"): two real Part 1.2 pictures; say 5 differences in
// 2 minutes, each a full comparison ("…, whereas…", "…bigger than…"). Every difference is stamped in your
// notebook and lights the clue cards it covers (people, place, action, weather, feelings). 5 = case closed.
// Speech: each finished sentence is judged; typing: add one sentence at a time. Rules: lib/classics.js.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useT } from '../../../../i18n/index.js';
import { listenLive, primeSpeech, recognitionSupported, unlockAudio } from '../../../../shared/lib/speech.js';
import { sfx } from '../../../../shared/lib/sound.js';
import { pick } from '../../../../shared/lib/steps.js';
import { PART1_2 } from '../../../speaking/data/part1_2.js';
import { CLUES, DETECTIVE, cluesIn, detectiveStars, judgeDifference } from '../../lib/classics.js';
import { ZS_PATHS } from '../../routes.js';
import ClassicEnd from '../../ui/ClassicEnd.jsx';
import ZIcon from '../../ui/Icon.jsx';
import '../../ui/classic.css';
import '../../ui/spoken.css';

const STARTERS = ['In the first picture…, whereas in the second…', 'The first one is … than the second one.', 'Unlike the first picture, the second shows…', 'Both pictures show…, but…'];

export default function PictureDetective() {
  const t = useT();
  const canListen = recognitionSupported();
  const [round, setRound] = useState(0);
  const set = useMemo(() => pick(PART1_2), [round]);
  const [phase, setPhase] = useState('intro'); // intro | play | closed | end
  const [found, setFound] = useState([]);
  const [last, setLast] = useState(null); // { text, verdict }
  const [interim, setInterim] = useState('');
  const [typing, setTyping] = useState(!canListen);
  const [typed, setTyped] = useState('');
  const [left, setLeft] = useState(DETECTIVE.seconds);
  const [error, setError] = useState('');
  const live = useRef(null);
  const foundRef = useRef([]);
  const ended = useRef(false);
  const covered = new Set(found.flatMap(cluesIn));

  useEffect(() => () => live.current?.stop(), []);

  function judge(text) {
    const s = text.trim();
    if (!s || ended.current) return;
    const verdict = judgeDifference(s, foundRef.current);
    setLast({ text: s, verdict });
    if (verdict !== 'found') {
      sfx('click');
      return;
    }
    const next = [...foundRef.current, s];
    foundRef.current = next;
    setFound(next);
    if (next.length >= DETECTIVE.goal) {
      sfx('combo');
      close();
    } else sfx('correct');
  }

  function close() {
    if (ended.current) return;
    ended.current = true;
    live.current?.stop();
    live.current = null;
    setInterim('');
    setPhase('closed');
    setTimeout(() => setPhase('end'), 1400);
  }

  // The 2-minute clock.
  useEffect(() => {
    if (phase !== 'play') return undefined;
    const started = Date.now();
    const timer = setInterval(() => {
      const rest = DETECTIVE.seconds - (Date.now() - started) / 1000;
      if (rest <= 0) {
        clearInterval(timer);
        setLeft(0);
        close();
      } else setLeft(rest);
    }, 200);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  function start() {
    primeSpeech();
    unlockAudio();
    sfx('start');
    foundRef.current = [];
    ended.current = false;
    setFound([]);
    setLast(null);
    setError('');
    setLeft(DETECTIVE.seconds);
    setPhase('play');
    if (!typing) {
      live.current = listenLive({
        onText: (_f, i) => setInterim(i),
        onSentence: judge,
        onError: (m) => {
          setError(m);
          setTyping(true);
        },
      });
    }
  }

  const Pictures = (
    <figure className="zs-pd__pics">
      <img src={set.image} alt={t('Two exam pictures: {t}', { t: set.title })} />
      <span className="zs-pd__tag is-a">A</span>
      <span className="zs-pd__tag is-b">B</span>
      {phase === 'closed' && (
        <span className="zs-pd__stamp" role="status">
          {t('Case closed')}
        </span>
      )}
    </figure>
  );

  if (phase === 'intro') {
    return (
      <div className="zs-page zs-cl">
        <Link to={ZS_PATHS.games} className="zs-help__back">
          <ZIcon name="chevron-left" size={14} stroke={2.4} />
          {t('Games')}
        </Link>
        <section className="zs-card zs-cl__intro">
          <div className="zs-pd__introart">{Pictures}</div>
          <div className="zs-cl__introtext">
            <span className="zs-label">{t('Classic · Part 1.2 comparing')}</span>
            <h1>{t('Picture detective')}</h1>
            <ul>
              <li>{t('Two real exam pictures. Find 5 differences in 2 minutes.')}</li>
              <li>{t('Each one must be a full comparison: “…, whereas…”, “…bigger than…”, “Unlike…”.')}</li>
              <li>{t('Each difference is stamped in your notebook and lights a clue card.')}</li>
            </ul>
            <div className="zs-cl__go">
              <button type="button" className="zs-btn zs-btn--primary" onClick={start}>
                <ZIcon name="play" size={16} />
                {t('Start the case')}
              </button>
              <button type="button" className="zs-btn zs-btn--secondary" onClick={() => setRound((r) => r + 1)}>
                {t('New pictures')}
              </button>
            </div>
            <label className="zs-cl__typeswitch">
              <input type="checkbox" checked={typing} onChange={(e) => setTyping(e.target.checked)} disabled={!canListen} /> {t('Type my answers instead of speaking')}
            </label>
          </div>
        </section>
      </div>
    );
  }

  if (phase === 'end') {
    const n = found.length;
    return (
      <div className="zs-page zs-cl">
        <ClassicEnd
          game="detective"
          score={n * DETECTIVE.points}
          stars={detectiveStars(n)}
          title={t('{n} of 5 differences', { n })}
          detail={{ found: n, set: set.id }}
          againLabel={t('New case')}
          onAgain={() => {
            setRound((r) => r + 1);
            setPhase('intro');
          }}
        >
          {n > 0 && (
            <ol className="zs-pd__notes">
              {found.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ol>
          )}
          {n < DETECTIVE.goal && <p className="zs-soft">{t('Each difference must be a full comparison with words like “whereas”, “but”, “unlike” or “bigger than”.')}</p>}
        </ClassicEnd>
      </div>
    );
  }

  return (
    <div className="zs-page zs-cl">
      <div className="zs-cl__top">
        <Link to={ZS_PATHS.games} className="zs-btn zs-btn--secondary">
          {t('Leave')}
        </Link>
        <span className="zs-cl__count">{t('{n} of {g} differences', { n: found.length, g: DETECTIVE.goal })}</span>
        <span className={`zs-pd__clock ${left <= 15 ? 'is-low' : ''}`}>{Math.ceil(left)}s</span>
      </div>
      <div className="zs-pd__layout">
        <div className="zs-pd__left">
          {Pictures}
          <div className="zs-pd__clues" aria-label={t('Clue cards')}>
            {CLUES.map(([id, label]) => (
              <span key={id} className={covered.has(id) ? 'is-on' : ''}>
                {t(label)}
              </span>
            ))}
          </div>
        </div>
        <section className="zs-card zs-pd__book" aria-live="polite">
          <h2>{t('Detective’s notebook')}</h2>
          <ol className="zs-pd__notes">
            {Array.from({ length: DETECTIVE.goal }, (_, n) => (
              <li key={n} className={found[n] ? 'is-found' : ''}>
                {found[n] || <span className="zs-muted">{t('Difference {n}…', { n: n + 1 })}</span>}
              </li>
            ))}
          </ol>
          {last && (
            <p className={`zs-pd__last is-${last.verdict}`}>
              {last.verdict === 'found' ? t('✓ Stamped!') : last.verdict === 'again' ? t('You said that one already.') : t('Not a full comparison yet. Try “…, whereas…”.')} <span className="zs-muted">“{last.text}”</span>
            </p>
          )}
          {typing ? (
            <form
              className="zs-spoken__type zs-pd__type"
              onSubmit={(e) => {
                e.preventDefault();
                judge(typed);
                setTyped('');
              }}
            >
              <input autoFocus aria-label={t('One difference')} placeholder={t('In the first picture…, whereas…')} value={typed} onChange={(e) => setTyped(e.target.value)} />
              <button type="submit" className="zs-btn zs-btn--primary">
                {t('Add')}
              </button>
            </form>
          ) : (
            <p className={`zs-pd__live ${interim ? '' : 'is-empty'}`}>{interim || t('Speak: one difference at a time…')}</p>
          )}
          {error && <p className="zs-pd__err">{t(error)}</p>}
          <details className="zs-pd__starters">
            <summary>{t('Sentence starters')}</summary>
            <ul>
              {STARTERS.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </details>
          <button type="button" className="zs-btn zs-btn--secondary" onClick={close}>
            {t('Close the case')}
          </button>
        </section>
      </div>
    </div>
  );
}
