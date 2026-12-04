// Fix the sentence: hear a sentence with one mistake, say the correct sentence.
// Up to 4 of the 10 come from the student's own AI-marked mistakes; the rest from a bank of common ones.
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../../app/state.jsx';
import { useT } from '../../../i18n/index.js';
import { listenOnce, recognitionSupported, speak, stopSpeaking } from '../../../shared/lib/speech.js';
import { shuffle } from '../../../shared/lib/steps.js';
import { sfx } from '../../../shared/lib/sound.js';
import { collectMistakes } from '../../progress/lib/mistakes.js';
import { Button, IconButton } from '../../speaking/ui/controls.jsx';
import GameResult from '../components/GameResult.jsx';
import GameShell from '../components/GameShell.jsx';
import { FIX_BANK } from '../data/fixBank.js';
import { fixedRight, wordCount } from '../lib/checks.js';

const ROUND = 10;
const OWN = 4;

function makeRound(attempts) {
  const own = shuffle(collectMistakes(attempts).filter((m) => wordCount(m.original) >= 3 && wordCount(m.original) <= 16 && wordCount(m.better) <= 16))
    .slice(0, OWN)
    .map((m) => ({ id: m.key, wrong: m.original, right: m.better, why: m.why, own: true }));
  return shuffle([...own, ...shuffle(FIX_BANK).slice(0, ROUND - own.length)]);
}

export default function FixSentence() {
  const t = useT();
  const { attempts } = useApp();
  const [items, setItems] = useState(null);
  const [i, setI] = useState(0);
  const [state, setState] = useState(''); // '' listening right wrong out (2 misses) shown
  const [tries, setTries] = useState(0);
  const [hint, setHint] = useState(false);
  const [heard, setHeard] = useState('');
  const [points, setPoints] = useState(0);
  const [right, setRight] = useState(0);
  const [error, setError] = useState('');
  const listenRef = useRef(null);
  const canListen = recognitionSupported();
  const x = items?.[i];

  useEffect(() => {
    if (x) speak(x.wrong);
    return () => stopSpeaking();
  }, [x]);

  useEffect(() => () => listenRef.current?.stop(), []);

  if (!items) {
    return (
      <GameShell id="fix" how={t('You hear a sentence with one mistake. Say the correct sentence out loud. A hint costs a few points.')}>
        <section className="gm-stage sp-card gm-center">
          <p className="gm-big">{t('10 sentences · 25 points each')}</p>
          <p className="gm-muted">{t('Some sentences come from your own answers, so you fix the mistakes you really make.')}</p>
          {!canListen && <p className="notice notice--warn">{t('Your browser cannot listen, so you will check yourself.')}</p>}
          <Button kind="voice" icon="mic" onClick={() => setItems(makeRound(attempts))}>
            {t('Start')}
          </Button>
        </section>
      </GameShell>
    );
  }

  if (!x) {
    const stars = right >= 9 ? 3 : right >= 6 ? 2 : right >= 3 ? 1 : 0;
    return (
      <GameShell id="fix">
        <GameResult game="fix" score={points} stars={stars} title={t('{a} of {b} fixed', { a: right, b: items.length })} detail={{ right, total: items.length }}>
          <div className="gm-btns">
            <Button
              icon="refresh"
              onClick={() => {
                setItems(makeRound(attempts));
                setI(0);
                setPoints(0);
                setRight(0);
                setState('');
              }}
            >
              {t('Play again')}
            </Button>
            <Button kind="secondary" to="/mistakes">
              {t('My mistakes')}
            </Button>
          </div>
        </GameResult>
      </GameShell>
    );
  }

  function award(ok) {
    if (ok) {
      const p = hint || tries > 0 ? 15 : 25;
      setPoints((n) => n + p);
      setRight((n) => n + 1);
      setState('right');
      sfx('correct');
    } else if (tries >= 1) {
      setState('out');
      sfx('wrong');
    } else {
      setState('wrong');
      sfx('wrong');
    }
    setTries((n) => n + 1);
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
      setHeard(guesses[0] || '');
      if (!guesses.length) {
        setState(tries ? 'wrong' : '');
        setError(t('We didn’t hear anything. Press the button and speak.'));
        return;
      }
      award(fixedRight(guesses, x.wrong, x.right));
    } catch (e) {
      setError(t(e.message));
      setState('');
    }
  }

  function next() {
    setI(i + 1);
    setState('');
    setTries(0);
    setHint(false);
    setHeard('');
    setError('');
  }

  const finished = state === 'right' || state === 'out' || state === 'self';
  return (
    <GameShell id="fix">
      <section className="gm-stage sp-card">
        <div className="gm-row">
          <p className="gm-kicker gm-kicker--coral">
            {i + 1} / {items.length}
            {x.own && <span className="gm-own"> · {t('from your answers')}</span>}
          </p>
          <span className="gm-score sp-num">
            {points} {t('pts')}
          </span>
        </div>
        <div className="gm-bar" aria-hidden="true">
          <span style={{ width: `${(i / items.length) * 100}%` }} />
        </div>
        <p className="gm-muted">{t('This sentence has a mistake. Say it correctly.')}</p>
        <p className="gm-sentence">
          {finished ? <del>{x.wrong}</del> : x.wrong}
          <IconButton icon="speaker" kind="ghost" label={t('Hear it again')} size={36} onClick={() => speak(x.wrong)} />
        </p>
        {(hint || finished) && x.why && <p className="gm-hint">💡 {x.why}</p>}

        {state === 'wrong' && (
          <p className="gm-verdict is-wrong">
            {t('Not yet. We heard:')} “{heard}”. {t('One more try!')}
          </p>
        )}
        {(finished || state === 'shown') && (
          <div className={`gm-answer ${state === 'right' ? 'is-right' : ''}`}>
            {state === 'right' && <p className="gm-verdict is-right">✓ {t('Correct!')}</p>}
            {state === 'out' && <p className="gm-verdict is-wrong">{t('The correct sentence:')}</p>}
            <p className="gm-sentence gm-sentence--ok">
              {x.right}
              <IconButton icon="speaker" kind="ghost" label={t('Listen')} size={36} onClick={() => speak(x.right)} />
            </p>
          </div>
        )}
        {error && <p className="notice notice--warn">{error}</p>}

        <div className="gm-btns">
          {!finished && state !== 'shown' && canListen && (
            <Button kind="voice" icon="mic" className={state === 'listening' ? 'is-listening' : ''} onClick={say}>
              {state === 'listening' ? t('Listening… speak now') : state === 'wrong' ? t('Try again') : t('Say the correct sentence')}
            </Button>
          )}
          {!finished && !hint && state !== 'listening' && state !== 'shown' && (
            <Button kind="secondary" onClick={() => setHint(true)}>
              {t('Hint')}
            </Button>
          )}
          {!finished && !canListen && state !== 'shown' && (
            <Button kind="secondary" onClick={() => setState('shown')}>
              {t('Show the answer')}
            </Button>
          )}
          {state === 'shown' && (
            <>
              <Button
                onClick={() => {
                  award(true);
                  setState('self');
                }}
              >
                {t('I said it right')}
              </Button>
              <Button
                kind="secondary"
                onClick={() => {
                  setState('self');
                  sfx('wrong');
                }}
              >
                {t('Not yet')}
              </Button>
            </>
          )}
          {finished && (
            <Button icon="arrow-right" iconSide="right" onClick={next}>
              {i + 1 < items.length ? t('Next') : t('Finish')}
            </Button>
          )}
        </div>
      </section>
      <p className="gm-muted gm-foot">
        {t('Fixing your own mistakes?')} <Link to="/mistakes">{t('Open My mistakes')}</Link>
      </p>
    </GameShell>
  );
}
