// Idea wheel (game of the day): spin a topic, get 3 topic words, speak 30 s and use all three.
// Words light up live while the student talks (browser speech recognition).
import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useT } from '../../../i18n/index.js';
import { listenLive, recognitionSupported, stopSpeaking } from '../../../shared/lib/speech.js';
import { shuffle } from '../../../shared/lib/steps.js';
import { sfx } from '../../../shared/lib/sound.js';
import { saidWord } from '../../../shared/lib/text.js';
import useCountdown from '../../speaking/components/useCountdown.js';
import { Button } from '../../speaking/ui/controls.jsx';
import { VOCAB, findTopic } from '../../words/data/vocab.js';
import GameResult from '../components/GameResult.jsx';
import GameShell from '../components/GameShell.jsx';
import { dayShuffle, wordCount } from '../lib/checks.js';

const SECONDS = 30;
const SLICES = ['#ff7a59', '#ffb547', '#ff5c8a', '#ffd2b8', '#ff9a6b', '#ffc56e', '#f7799c', '#f2c3a8'];
const SEG = 360 / SLICES.length;
// Rotation that puts slice i under the pointer at the top.
const toTop = (i) => (360 - (i * SEG + SEG / 2)) % 360;
// Short names that fit on a slice.
const label = (topic) => (topic.id === 'environment' ? 'Nature' : topic.title.split(/ & |, /)[0]);
const pickWords = (topic, daily = false) => (daily ? dayShuffle(topic.words) : shuffle(topic.words)).slice(0, 3).map((w) => w.word.replace(/\(.*?\)/g, '').trim());

/** Spin state, shared by the Games page hero and the game itself. */
export function useIdeaWheel(startTopic, startWords) {
  const [topics] = useState(() => {
    const today = dayShuffle(VOCAB).slice(0, SLICES.length);
    const first = findTopic(startTopic);
    return first && !today.includes(first) ? [first, ...today.slice(1)] : today;
  });
  const startIdx = Math.max(0, topics.findIndex((x) => x.id === startTopic));
  const [idx, setIdx] = useState(startIdx);
  const [angle, setAngle] = useState(toTop(startIdx));
  const [spinning, setSpinning] = useState(false);
  const [words, setWords] = useState(() => (startWords?.length === 3 ? startWords : pickWords(topics[startIdx], true)));

  function spin() {
    if (spinning) return;
    const next = Math.floor(Math.random() * topics.length);
    // Turn clockwise 5 full times, then stop with that slice under the pointer.
    setAngle((a) => Math.ceil(a / 360) * 360 + 360 * 5 + toTop(next));
    setSpinning(true);
    sfx('whoosh');
    for (let t = 0, gap = 50; t < 2900; t += gap, gap *= 1.12) setTimeout(() => sfx('tick'), t);
    setTimeout(() => {
      sfx('coin');
      setIdx(next);
      setWords(pickWords(topics[next]));
      setSpinning(false);
    }, 3100);
  }
  return { topics, topic: topics[idx], words, angle, spinning, spin };
}

/** The spinning wheel. labels: one short text per slice; angle/spinning from the caller. */
export function Wheel({ wheel, labels, size: wanted = 340, emoji = false }) {
  const t = useT();
  // Smaller on narrow phones so the page never scrolls sideways.
  const size = typeof window === 'undefined' ? wanted : Math.max(220, Math.min(wanted, window.innerWidth - 90));
  const names = labels || wheel.topics.map((tp) => t(label(tp)));
  const seg = 360 / names.length;
  const gradient = `conic-gradient(${names.map((_, i) => `${SLICES[i % SLICES.length]} ${i * seg}deg ${(i + 1) * seg}deg`).join(', ')})`;
  return (
    <div className={`iw ${emoji ? 'iw--emoji' : ''}`} style={{ width: size, height: size }}>
      <span className="iw__pointer" aria-hidden="true" />
      <div className={`iw__disc ${wheel.spinning ? 'is-spinning' : ''}`} style={{ background: gradient, transform: `rotate(${wheel.angle}deg)` }}>
        {names.map((name, i) => (
          <span key={i} className="iw__label" style={{ transform: `rotate(${i * seg + seg / 2}deg) translateY(-${size * 0.33}px)` }}>
            {name}
          </span>
        ))}
      </div>
      <button type="button" className="iw__spin" onClick={wheel.spin} disabled={wheel.spinning} aria-label={t('Spin the wheel')}>
        {t('SPIN')}
      </button>
    </div>
  );
}

export default function IdeaWheel() {
  const t = useT();
  const [params] = useSearchParams();
  const wheel = useIdeaWheel(params.get('topic'), params.get('w')?.split('|'));
  const [phase, setPhase] = useState(params.get('go') ? 'speak' : 'spin'); // spin | speak | done
  const [text, setText] = useState('');
  const [interim, setInterim] = useState('');
  const [error, setError] = useState('');
  const [round, setRound] = useState(0);
  const live = useRef(null);
  const canListen = recognitionSupported();

  useEffect(() => {
    if (phase !== 'speak') return undefined;
    stopSpeaking();
    setText('');
    setInterim('');
    setError('');
    live.current = listenLive({
      onText: (f, i) => {
        setText(f);
        setInterim(i);
      },
      onError: (m) => {
        setError(t(m));
        setPhase('spin');
      },
    });
    return () => live.current?.stop();
  }, [phase, round]);

  const left = useCountdown(SECONDS, phase === 'speak', () => finish());
  const all = `${text} ${interim}`;
  const used = wheel.words.filter((w) => saidWord(all, w));
  const prevUsed = useRef(0);
  useEffect(() => {
    if (phase === 'speak' && used.length > prevUsed.current) sfx(used.length === 3 ? 'combo' : 'pop');
    prevUsed.current = used.length;
  }, [used.length, phase]);

  function finish() {
    const final = live.current?.stop();
    if (final !== undefined) setText(`${final} ${interim}`.trim());
    setPhase('done');
  }

  const words = wordCount(text);
  const usedFinal = wheel.words.filter((w) => saidWord(text, w));

  return (
    <GameShell id="wheel" how={t('Spin the wheel. Then speak for 30 seconds about the topic and use all three words. They light up when we hear them.')}>
      {phase === 'spin' && (
        <section className="gm-stage sp-card gm-wheelplay">
          <Wheel wheel={wheel} />
          <div className="gm-wheelplay__body">
            <p className="gm-kicker gm-kicker--coral">{t('Your topic')}</p>
            <h2 className="sp-h2 gm-topic">{wheel.spinning ? '…' : t(label(wheel.topic))}</h2>
            <p className="gm-muted">{t(wheel.topic.questions[0])}</p>
            <WordChips words={wheel.words} used={[]} />
            {error && <p className="notice notice--warn">{error}</p>}
            {!canListen && <p className="notice notice--warn">{t('This game needs a browser that can listen: Chrome, Edge or Safari.')}</p>}
            <div className="gm-btns">
              <Button kind="secondary" icon="refresh" onClick={wheel.spin} disabled={wheel.spinning}>
                {t('Spin again')}
              </Button>
              <Button kind="voice" icon="mic" disabled={wheel.spinning || !canListen} onClick={() => setPhase('speak')}>
                {t('Speak 30s')}
              </Button>
            </div>
          </div>
        </section>
      )}

      {phase === 'speak' && (
        <section className="gm-stage sp-card">
          <div className="gm-row">
            <p className="gm-kicker gm-kicker--coral">
              <span className="gm-rec" /> {t('Speak about')}: {t(label(wheel.topic))}
            </p>
            <span className={`gm-clock sp-num ${left <= 5 ? 'is-low' : ''}`}>{left}s</span>
          </div>
          <p className="gm-muted">{t(wheel.topic.questions[0])}</p>
          <WordChips words={wheel.words} used={used} big />
          <p className="gm-live" aria-live="polite">
            {text} <span>{interim}</span>
            {!text && !interim && <em>{t('Start speaking. We are listening…')}</em>}
          </p>
          <div className="gm-btns">
            <Button kind="secondary" onClick={finish}>
              {t('Finish now')}
            </Button>
          </div>
        </section>
      )}

      {phase === 'done' && (
        <GameResult
          key={round}
          game="wheel"
          score={usedFinal.length * 100 + Math.min(words, 50) * 2}
          stars={usedFinal.length}
          title={usedFinal.length === 3 ? t('All three words!') : t('You used {n} of 3 words', { n: usedFinal.length })}
          detail={{ topic: wheel.topic.id, used: usedFinal.length, words }}
        >
          <WordChips words={wheel.words} used={usedFinal} />
          <p className="gm-muted">{t('You said {n} words.', { n: words })} {usedFinal.length < 3 && t('Tip: plan one sentence for each word before you start.')}</p>
          {text && <p className="gm-said">“{text}”</p>}
          <div className="gm-btns">
            <Button
              icon="refresh"
              onClick={() => {
                setRound((r) => r + 1);
                setPhase('speak');
              }}
            >
              {t('Same words again')}
            </Button>
            <Button
              kind="secondary"
              onClick={() => {
                setRound((r) => r + 1);
                setPhase('spin');
              }}
            >
              {t('New spin')}
            </Button>
          </div>
        </GameResult>
      )}
    </GameShell>
  );
}

export function WordChips({ words, used, big = false }) {
  return (
    <div className={`gm-chips ${big ? 'gm-chips--big' : ''}`}>
      {words.map((w) => (
        <span key={w} className={`gm-chip ${used.includes(w) ? 'is-on' : ''}`}>
          {used.includes(w) && '✓ '}
          {w}
        </span>
      ))}
    </div>
  );
}
