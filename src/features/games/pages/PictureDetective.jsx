// Picture detective: two real Part 1.2 exam pictures. Say 5 differences, each as a full comparison.
import { useEffect, useRef, useState } from 'react';
import { useT } from '../../../i18n/index.js';
import { listenLive, recognitionSupported } from '../../../shared/lib/speech.js';
import { pick } from '../../../shared/lib/steps.js';
import { sfx } from '../../../shared/lib/sound.js';
import useCountdown from '../../speaking/components/useCountdown.js';
import { PART1_2 } from '../../speaking/data/part1_2.js';
import { Button } from '../../speaking/ui/controls.jsx';
import GameResult from '../components/GameResult.jsx';
import GameShell from '../components/GameShell.jsx';
import { isDifference, wordList } from '../lib/checks.js';

const GOAL = 5;
const SECONDS = 120;
const STARTERS = ['In the first picture…, whereas in the second…', 'The first one is … than the second one.', 'Unlike the first picture, the second picture shows…', 'In the first photo … but in the second photo …'];

// Two phrases count as the same difference if they share most of their words.
function same(a, b) {
  const x = new Set(wordList(a));
  const y = wordList(b);
  return y.filter((w) => x.has(w)).length / Math.max(y.length, x.size) > 0.7;
}

export default function PictureDetective() {
  const t = useT();
  const [set, setSet] = useState(() => pick(PART1_2));
  const [phase, setPhase] = useState('look'); // look | play | done
  const [found, setFound] = useState([]);
  const [last, setLast] = useState(null); // { text, ok }
  const [interim, setInterim] = useState('');
  const [error, setError] = useState('');
  const [round, setRound] = useState(0);
  const live = useRef(null);
  const foundRef = useRef([]);
  const canListen = recognitionSupported();

  function stop() {
    live.current?.stop();
    setInterim('');
    setPhase('done');
  }

  useEffect(() => {
    if (phase !== 'play') return undefined;
    foundRef.current = [];
    setFound([]);
    setLast(null);
    setError('');
    live.current = listenLive({
      onText: (_f, i) => setInterim(i),
      onSentence: (s) => {
        const list = foundRef.current;
        if (list.length >= GOAL) return;
        const ok = isDifference(s) && !list.some((d) => same(d, s));
        setLast({ text: s, ok, dup: isDifference(s) && !ok });
        if (ok) {
          const next = [...list, s];
          foundRef.current = next;
          setFound(next);
          sfx(next.length === GOAL ? 'combo' : 'correct');
          if (next.length === GOAL) setTimeout(stop, 600);
        } else sfx('click');
      },
      onError: (m) => {
        setError(t(m));
        setPhase('look');
      },
    });
    return () => live.current?.stop();
  }, [phase, round]);

  const left = useCountdown(SECONDS, phase === 'play', stop);

  const picture = (
    <figure className="gm-pics">
      <img src={set.image} alt={t('Two exam pictures: {title}', { title: set.title })} />
      <span className="gm-pics__tag gm-pics__tag--a">A</span>
      <span className="gm-pics__tag gm-pics__tag--b">B</span>
    </figure>
  );

  if (phase === 'done') {
    const n = found.length;
    return (
      <GameShell id="detective" wide>
        <GameResult key={round} game="detective" score={n * 60} stars={n >= 5 ? 3 : n >= 3 ? 2 : n >= 1 ? 1 : 0} title={t('{n} of 5 differences', { n })} detail={{ found: n, set: set.id }}>
          {n > 0 && (
            <ol className="gm-found">
              {found.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ol>
          )}
          {n < GOAL && <p className="gm-tip">{t('Each difference must be a full comparison with words like “whereas”, “but”, “unlike” or “bigger than”.')}</p>}
          <div className="gm-btns">
            <Button
              icon="refresh"
              onClick={() => {
                setRound((r) => r + 1);
                setPhase('play');
              }}
            >
              {t('Same pictures again')}
            </Button>
            <Button
              kind="secondary"
              onClick={() => {
                setSet(pick(PART1_2.filter((x) => x.id !== set.id)));
                setRound((r) => r + 1);
                setPhase('look');
              }}
            >
              {t('New pictures')}
            </Button>
          </div>
        </GameResult>
      </GameShell>
    );
  }

  return (
    <GameShell id="detective" wide how={t('Look at the two pictures from a real Part 1.2 task. Say 5 differences. Each one must be a full comparison sentence.')}>
      <section className="gm-stage sp-card gm-detect">
        {picture}
        <div className="gm-detect__side">
          <div className="gm-row">
            <p className="gm-kicker gm-kicker--coral">{t(set.title)}</p>
            {phase === 'play' && <span className={`gm-clock sp-num ${left <= 15 ? 'is-low' : ''}`}>{left}s</span>}
          </div>
          <div className="gm-slots" aria-label={t('{n} of 5 differences', { n: found.length })}>
            {Array.from({ length: GOAL }, (_, n) => (
              <span key={n} className={n < found.length ? 'is-on' : ''}>
                {n + 1}
              </span>
            ))}
          </div>
          {phase === 'look' && (
            <>
              <p className="gm-kicker">{t('Useful starters')}</p>
              <ul className="gm-starters">
                {STARTERS.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
              {!canListen && <p className="notice notice--warn">{t('This game needs a browser that can listen: Chrome, Edge or Safari.')}</p>}
              {error && <p className="notice notice--warn">{error}</p>}
              <div className="gm-btns">
                <Button kind="voice" icon="mic" disabled={!canListen} onClick={() => setPhase('play')}>
                  {t('Start · 2 minutes')}
                </Button>
                <Button kind="secondary" icon="refresh" onClick={() => setSet(pick(PART1_2.filter((x) => x.id !== set.id)))}>
                  {t('New pictures')}
                </Button>
              </div>
            </>
          )}
          {phase === 'play' && (
            <>
              <ol className="gm-found">
                {found.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ol>
              <p className="gm-live" aria-live="polite">
                {interim ? <span>{interim}</span> : <em>{t('Say one difference, then pause.')}</em>}
              </p>
              {last && !last.ok && (
                <p className="gm-verdict is-wrong">
                  “{last.text}” — {last.dup ? t('you already said that one.') : t('make it a full comparison (whereas, but, unlike, …than).')}
                </p>
              )}
              <div className="gm-btns">
                <Button kind="secondary" onClick={stop}>
                  {t('Finish')}
                </Button>
              </div>
            </>
          )}
        </div>
      </section>
    </GameShell>
  );
}
