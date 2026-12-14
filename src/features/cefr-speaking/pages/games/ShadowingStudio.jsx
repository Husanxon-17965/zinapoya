// Shadowing studio, new look (classic game "shadow"): hear an example sentence from the word bank, then say it
// straight away with the same words and rhythm. 6 sentences, 2 takes each; the best take counts. While the
// sentence plays, its words light up one by one (karaoke); after a take each word turns green (heard) or red.
// Score as before: average match × 3. Needs a browser that can listen. Rules: lib/classics.js.
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useT } from '../../../../i18n/index.js';
import { listenOnce, primeSpeech, recognitionSupported, speak, stopSpeaking, unlockAudio } from '../../../../shared/lib/speech.js';
import { sfx } from '../../../../shared/lib/sound.js';
import { VOCAB } from '../../../words/data/vocab.js';
import { checkSaid, words } from '../../../games/lib/pronounce.js';
import { SHADOW, shadowRound, shadowScore } from '../../lib/classics.js';
import { ZS_PATHS } from '../../routes.js';
import ClassicEnd from '../../ui/ClassicEnd.jsx';
import ZIcon from '../../ui/Icon.jsx';
import '../../ui/classic.css';

const shortTitle = (topic) => topic.title.split(/ & |, /)[0];
const METER = 12;

export default function ShadowingStudio() {
  const t = useT();
  const canListen = recognitionSupported();
  const [topicId, setTopicId] = useState('mix');
  const [items, setItems] = useState(null);
  const [i, setI] = useState(0);
  const [best, setBest] = useState(null); // { marks, score, heard }
  const [takes, setTakes] = useState(0);
  const [state, setState] = useState(''); // '' | playing | listening
  const [lit, setLit] = useState(-1);
  const [matches, setMatches] = useState([]);
  const [error, setError] = useState('');
  const listenRef = useRef(null);
  const litTimer = useRef(null);
  const x = items?.[i];

  useEffect(
    () => () => {
      stopSpeaking();
      listenRef.current?.stop();
      clearInterval(litTimer.current);
    },
    [],
  );

  // A new sentence: play it once.
  useEffect(() => {
    if (x) play();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [x]);

  async function play(rate = 0.95) {
    if (!x) return;
    stopSpeaking();
    setState('playing');
    const n = words(x).length;
    const step = 360 / rate;
    clearInterval(litTimer.current);
    setLit(0);
    let k = 0;
    litTimer.current = setInterval(() => {
      k += 1;
      setLit(k < n ? k : n - 1);
    }, step);
    await speak(x, { rate });
    clearInterval(litTimer.current);
    setLit(-1);
    setState((s) => (s === 'playing' ? '' : s));
  }

  function start() {
    primeSpeech();
    unlockAudio();
    sfx('start');
    setItems(shadowRound(topicId));
    setI(0);
    setMatches([]);
    setBest(null);
    setTakes(0);
  }

  async function take() {
    if (state === 'listening') {
      listenRef.current?.stop();
      return;
    }
    stopSpeaking();
    clearInterval(litTimer.current);
    setLit(-1);
    setError('');
    setState('listening');
    const l = listenOnce({ timeoutMs: 12000 });
    listenRef.current = l;
    try {
      const guesses = await l.result;
      if (!guesses.length) {
        setError(t('We didn’t hear anything. Press the button and speak.'));
        setState('');
        return;
      }
      const res = checkSaid(x, guesses);
      setBest((b) => (!b || res.score > b.score ? res : b));
      setTakes((n) => n + 1);
      setState('');
      sfx(res.score >= SHADOW.great ? 'correct' : res.score >= 0.5 ? 'pop' : 'wrong');
    } catch (e) {
      setError(t(e.message));
      setState('');
    }
  }

  function next() {
    stopSpeaking();
    setMatches((m) => [...m, best?.score || 0]);
    setI((n) => n + 1);
    setBest(null);
    setTakes(0);
    setState('');
    setError('');
  }

  // ---- Choose sentences ----
  if (!items) {
    return (
      <div className="zs-page zs-cl">
        <div className="zs-cl__top">
          <Link to={ZS_PATHS.games} className="zs-btn zs-btn--secondary">
            {t('Leave')}
          </Link>
        </div>
        <section className="zs-card zs-sh__start">
          <span className="zs-label">{t('Classic · Pronunciation')}</span>
          <h1 className="zs-sb__title">{t('Shadowing studio')}</h1>
          <p className="zs-soft">{t('Listen to a sentence, then say it straight away, with the same words and rhythm. 6 sentences, 2 takes each. Your best take counts.')}</p>
          <span className="zs-label">{t('Choose sentences')}</span>
          <div className="zs-sh__topics">
            {[{ id: 'mix', name: t('Mixed'), emoji: '🎲' }, ...VOCAB.map((tp) => ({ id: tp.id, name: t(shortTitle(tp)), emoji: tp.emoji }))].map((tp) => (
              <button key={tp.id} type="button" className={`zs-sh__topic ${topicId === tp.id ? 'is-on' : ''}`} aria-pressed={topicId === tp.id} onClick={() => setTopicId(tp.id)}>
                <span aria-hidden="true">{tp.emoji}</span> {tp.name}
              </button>
            ))}
          </div>
          {!canListen && <p className="zs-spoken__err">{t('This game needs a browser that can listen: Chrome, Edge or Safari.')}</p>}
          <button type="button" className="zs-btn zs-btn--primary" disabled={!canListen} onClick={start}>
            <ZIcon name="mic" size={16} />
            {t('Enter the studio')}
          </button>
        </section>
      </div>
    );
  }

  // ---- The end ----
  if (!x) {
    const r = shadowScore(matches);
    return (
      <div className="zs-page zs-cl">
        <ClassicEnd game="shadow" score={r.score} stars={r.stars} title={t('{n}% match', { n: r.avg })} detail={{ match: r.avg, topic: topicId }} onAgain={start}>
          <div className="zs-sh__takes">
            {items.map((s, n) => (
              <div key={s} className="zs-sh__row">
                <b className={matches[n] >= SHADOW.great ? 'is-good' : matches[n] >= 0.5 ? '' : 'is-low'}>{Math.round((matches[n] || 0) * 100)}%</b>
                <span>{s}</span>
              </div>
            ))}
          </div>
          <p className="zs-soft">{r.avg >= 85 ? t('Very clear and natural. Try a harder topic next.') : t('Listen to the slow version first, then copy the speed.')}</p>
        </ClassicEnd>
      </div>
    );
  }

  // ---- A sentence ----
  const target = words(x);
  const raw = x.split(/[\s-]+/).filter((w) => words(w).length);
  const shown = raw.length === target.length ? raw : target;
  const pct = best ? Math.round(best.score * 100) : null;
  const level = best ? Math.round(best.score * METER) : 0;
  const canTake = takes < SHADOW.takes && (best?.score ?? 0) < 1;
  return (
    <div className="zs-page zs-cl">
      <div className="zs-cl__top">
        <Link to={ZS_PATHS.games} className="zs-btn zs-btn--secondary">
          {t('Leave')}
        </Link>
        <span className="zs-cl__count">{t('Sentence {a} of {b}', { a: i + 1, b: items.length })}</span>
        <span className={`zs-sh__onair is-${state || 'idle'}`}>
          {state === 'listening' ? t('REC') : state === 'playing' ? t('PLAYING') : t('STUDIO')}
        </span>
      </div>
      <div className="zs-sh__dots" aria-hidden="true">
        {items.map((s, n) => (
          <span key={s} className={n < i ? 'is-done' : n === i ? 'is-now' : ''} />
        ))}
      </div>

      <section className={`zs-card zs-sh__desk is-${state || 'idle'}`}>
        <p className="zs-sh__sentence" aria-live="polite">
          {shown.map((w, n) => (
            <span key={n} className={best ? (best.marks[n] ? 'is-ok' : 'is-miss') : n === lit ? 'is-lit' : n < lit ? 'is-past' : ''}>
              {w}{' '}
            </span>
          ))}
        </p>

        <div className="zs-sh__meter" role="img" aria-label={pct === null ? t('No take yet') : t('{n}% match', { n: pct })}>
          {Array.from({ length: METER }, (_, n) => (
            <span key={n} className={n < level ? (n >= METER - 2 ? 'is-top' : n >= METER - 5 ? 'is-mid' : 'is-on') : ''} style={{ transitionDelay: `${n * 40}ms` }} />
          ))}
          <b>{pct === null ? '—' : `${pct}%`}</b>
        </div>
        {best && best.score < 1 && <p className="zs-soft zs-sh__tip">{t('Red words did not come through clearly. Listen again and copy them.')}</p>}
        {error && <p className="zs-spoken__err">{error}</p>}

        <div className="zs-sh__controls">
          <button type="button" className="zs-sh__ctl" disabled={state !== ''} onClick={() => play()}>
            <ZIcon name="speaker" size={16} /> {t('Listen')}
          </button>
          <button type="button" className="zs-sh__ctl" disabled={state !== ''} onClick={() => play(0.7)}>
            🐢 {t('Slow')}
          </button>
          <span className="zs-sh__takecount">{t('Take {a} of {b}', { a: Math.min(takes + 1, SHADOW.takes), b: SHADOW.takes })}</span>
        </div>

        {canTake && !best ? (
          <button type="button" className={`zs-btn zs-btn--primary zs-btn--block zs-sh__rec ${state === 'listening' ? 'is-rec' : ''}`} disabled={state === 'playing'} onClick={take}>
            <span className="zs-sh__dot" aria-hidden="true" />
            {state === 'listening' ? t('Listening… speak now') : t('Your turn')}
          </button>
        ) : (
          <div className="zs-sh__after">
            {canTake && (
              <button type="button" className={`zs-btn zs-btn--secondary ${state === 'listening' ? 'is-rec' : ''}`} disabled={state === 'playing'} onClick={take}>
                {state === 'listening' ? t('Listening… speak now') : t('Take 2')}
              </button>
            )}
            <button type="button" className="zs-btn zs-btn--primary" disabled={state === 'listening'} onClick={next}>
              {i + 1 < items.length ? t('Next sentence') : t('Finish')}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
