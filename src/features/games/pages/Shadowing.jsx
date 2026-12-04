// Shadowing studio: listen to a sentence, say it the same way. We show which words came through clearly.
import { useEffect, useRef, useState } from 'react';
import { useT } from '../../../i18n/index.js';
import { listenOnce, recognitionSupported, speak, stopSpeaking } from '../../../shared/lib/speech.js';
import { shuffle } from '../../../shared/lib/steps.js';
import { sfx } from '../../../shared/lib/sound.js';
import { Button, Chip } from '../../speaking/ui/controls.jsx';
import { VOCAB, findTopic } from '../../words/data/vocab.js';
import GameResult from '../components/GameResult.jsx';
import GameShell from '../components/GameShell.jsx';
import { checkSaid, words } from '../lib/pronounce.js';

const ROUND = 6;
const TRIES = 2;
const label = (topic) => topic.title.split(/ & |, /)[0];

function makeRound(topicId) {
  const pool = topicId === 'mix' ? VOCAB.flatMap((tp) => tp.words) : (findTopic(topicId) || VOCAB[0]).words;
  return shuffle(pool)
    .map((w) => w.example)
    .filter((s) => words(s).length >= 5 && words(s).length <= 13)
    .slice(0, ROUND);
}

export default function Shadowing() {
  const t = useT();
  const [topicId, setTopicId] = useState('mix');
  const [items, setItems] = useState(null);
  const [i, setI] = useState(0);
  const [best, setBest] = useState(null); // { marks, score, heard }
  const [tries, setTries] = useState(0);
  const [state, setState] = useState(''); // '' playing listening checked
  const [scores, setScores] = useState([]);
  const [error, setError] = useState('');
  const listenRef = useRef(null);
  const canListen = recognitionSupported();
  const x = items?.[i];

  async function play(rate = 0.95) {
    setState('playing');
    await speak(x, { rate });
    setState((s) => (s === 'playing' ? (best ? 'checked' : '') : s));
  }

  useEffect(() => {
    if (x) play();
    return () => stopSpeaking();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [x]);
  useEffect(() => () => listenRef.current?.stop(), []);

  if (!items) {
    return (
      <GameShell id="shadow" how={t('Listen to a native-speaker sentence, then say it straight away, with the same words and rhythm. 6 sentences, 2 tries each.')}>
        <section className="gm-stage sp-card">
          <p className="gm-kicker">{t('Choose sentences')}</p>
          <div className="gm-chiprow">
            <Chip selected={topicId === 'mix'} onClick={() => setTopicId('mix')}>
              {t('Mixed')}
            </Chip>
            {VOCAB.map((tp) => (
              <Chip key={tp.id} selected={topicId === tp.id} onClick={() => setTopicId(tp.id)}>
                {t(label(tp))}
              </Chip>
            ))}
          </div>
          {!canListen && <p className="notice notice--warn">{t('This game needs a browser that can listen: Chrome, Edge or Safari.')}</p>}
          <div className="gm-btns">
            <Button kind="voice" icon="speaker" disabled={!canListen} onClick={() => setItems(makeRound(topicId))}>
              {t('Start')}
            </Button>
          </div>
        </section>
      </GameShell>
    );
  }

  if (!x) {
    const avg = Math.round((scores.reduce((s, n) => s + n, 0) / Math.max(1, scores.length)) * 100);
    const stars = avg >= 85 ? 3 : avg >= 65 ? 2 : avg >= 40 ? 1 : 0;
    return (
      <GameShell id="shadow">
        <GameResult game="shadow" score={avg * 3} stars={stars} title={t('{n}% match', { n: avg })} detail={{ match: avg, topic: topicId }}>
          <p className="gm-muted">{avg >= 85 ? t('Very clear and natural. Try a harder topic next.') : t('Listen to the slow version first, then copy the speed.')}</p>
          <div className="gm-btns">
            <Button
              icon="refresh"
              onClick={() => {
                setItems(makeRound(topicId));
                setI(0);
                setScores([]);
                setBest(null);
                setTries(0);
              }}
            >
              {t('Play again')}
            </Button>
            <Button kind="secondary" onClick={() => setItems(null)}>
              {t('Other sentences')}
            </Button>
          </div>
        </GameResult>
      </GameShell>
    );
  }

  async function shadow() {
    if (state === 'listening') {
      listenRef.current?.stop();
      return;
    }
    stopSpeaking();
    setError('');
    setState('listening');
    const l = listenOnce({ timeoutMs: 12000 });
    listenRef.current = l;
    try {
      const guesses = await l.result;
      if (!guesses.length) {
        setError(t('We didn’t hear anything. Press the button and speak.'));
        setState(best ? 'checked' : '');
        return;
      }
      const res = checkSaid(x, guesses);
      setBest((b) => (!b || res.score > b.score ? res : b));
      setTries((n) => n + 1);
      setState('checked');
      sfx(res.score >= 0.85 ? 'correct' : res.score >= 0.5 ? 'pop' : 'wrong');
    } catch (e) {
      setError(t(e.message));
      setState(best ? 'checked' : '');
    }
  }

  function next() {
    setScores((s) => [...s, best?.score || 0]);
    setI(i + 1);
    setBest(null);
    setTries(0);
    setState('');
    setError('');
  }

  // Show the sentence as written; colour each word by the check (same split as words()).
  const target = words(x);
  const raw = x.split(/[\s-]+/).filter((w) => words(w).length);
  const shown = raw.length === target.length ? raw : target;
  const pct = best ? Math.round(best.score * 100) : null;
  return (
    <GameShell id="shadow">
      <section className="gm-stage sp-card">
        <div className="gm-row">
          <p className="gm-kicker gm-kicker--coral">
            {t('Sentence')} {i + 1} / {items.length}
          </p>
          {pct !== null && <span className={`gm-score sp-num ${pct >= 85 ? 'is-good' : ''}`}>{pct}%</span>}
        </div>
        <div className="gm-bar" aria-hidden="true">
          <span style={{ width: `${(i / items.length) * 100}%` }} />
        </div>
        <p className="gm-sentence gm-shadow">
          {best
            ? shown.map((w, n) => (
                <span key={n} className={best.marks[n] ? 'is-ok' : 'is-miss'}>
                  {w}{' '}
                </span>
              ))
            : x}
        </p>
        {best && best.score < 1 && <p className="gm-muted sp-body-s">{t('Red words did not come through clearly. Listen again and copy them.')}</p>}
        {error && <p className="notice notice--warn">{error}</p>}
        <div className="gm-btns">
          <Button kind="secondary" icon="speaker" disabled={state === 'listening' || state === 'playing'} onClick={() => play()}>
            {t('Listen')}
          </Button>
          <Button kind="secondary" disabled={state === 'listening' || state === 'playing'} onClick={() => play(0.7)}>
            {t('Slow')}
          </Button>
          {tries < TRIES && (best?.score ?? 0) < 1 && (
            <Button kind="voice" icon="mic" className={state === 'listening' ? 'is-listening' : ''} disabled={state === 'playing'} onClick={shadow}>
              {state === 'listening' ? t('Listening… speak now') : tries ? t('Try again') : t('Your turn')}
            </Button>
          )}
          {best && (
            <Button icon="arrow-right" iconSide="right" onClick={next}>
              {i + 1 < items.length ? t('Next') : t('Finish')}
            </Button>
          )}
        </div>
      </section>
    </GameShell>
  );
}
