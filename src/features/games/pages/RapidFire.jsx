// Rapid fire: 10 real Part 1.1 questions, 10 seconds each. A full answer (4+ words) gets full points.
import { useEffect, useRef, useState } from 'react';
import { useT } from '../../../i18n/index.js';
import { listenOnce, primeSpeech, recognitionSupported, speak, stopSpeaking } from '../../../shared/lib/speech.js';
import { shuffle } from '../../../shared/lib/steps.js';
import { sfx } from '../../../shared/lib/sound.js';
import { PART1_1 } from '../../speaking/data/part1_1.js';
import { Button } from '../../speaking/ui/controls.jsx';
import GameResult from '../components/GameResult.jsx';
import GameShell from '../components/GameShell.jsx';
import { wordCount } from '../lib/checks.js';

const ROUND = 10;
const SECONDS = 10;
const FULL = 4; // words in a "full" answer

export default function RapidFire() {
  const t = useT();
  const [qs, setQs] = useState(null);
  const [i, setI] = useState(0);
  const [phase, setPhase] = useState('ask'); // ask | listen | heard
  const [left, setLeft] = useState(SECONDS);
  const [answers, setAnswers] = useState([]); // { q, heard, words }
  const listenRef = useRef(null);
  const alive = useRef(true);
  const canListen = recognitionSupported();
  const q = qs?.[i];

  useEffect(
    () => () => {
      alive.current = false;
      listenRef.current?.stop();
      stopSpeaking();
    },
    [],
  );

  // Ask → listen up to 10 s → show what we heard → next question.
  useEffect(() => {
    if (!q) return undefined;
    let cancelled = false;
    let timer;
    (async () => {
      setPhase('ask');
      setLeft(SECONDS);
      await speak(q.text, { rate: 1 });
      if (cancelled) return;
      setPhase('listen');
      sfx('tick');
      const startedAt = Date.now();
      timer = setInterval(() => setLeft(Math.max(0, SECONDS - Math.floor((Date.now() - startedAt) / 1000))), 200);
      const l = listenOnce({ timeoutMs: SECONDS * 1000 });
      listenRef.current = l;
      let guesses = [];
      try {
        guesses = await l.result;
      } catch {
        guesses = [];
      }
      clearInterval(timer);
      if (cancelled || !alive.current) return;
      const heard = guesses[0] || '';
      const words = wordCount(heard);
      sfx(words >= FULL ? 'correct' : words ? 'pop' : 'wrong');
      setAnswers((a) => [...a, { q: q.text, heard, words }]);
      setPhase('heard');
      setTimeout(() => !cancelled && alive.current && setI((n) => n + 1), 1600);
    })();
    return () => {
      cancelled = true;
      clearInterval(timer);
      listenRef.current?.stop();
    };
  }, [q]);

  if (!qs) {
    return (
      <GameShell id="rapid" how={t('You hear 10 real Part 1.1 questions. Answer each one in 10 seconds, in a full sentence. No time to think, just like warming up before the exam.')}>
        <section className="gm-stage sp-card gm-center">
          <p className="gm-big">{t('10 questions · 10 seconds each')}</p>
          <p className="gm-muted">{t('Full answer (4 words or more) = 25 points. A short answer = 10.')}</p>
          {!canListen && <p className="notice notice--warn">{t('This game needs a browser that can listen: Chrome, Edge or Safari.')}</p>}
          <Button
            kind="voice"
            icon="mic"
            disabled={!canListen}
            onClick={() => {
              primeSpeech();
              setAnswers([]);
              setI(0);
              setQs(shuffle(PART1_1).slice(0, ROUND));
            }}
          >
            {t('Start')}
          </Button>
        </section>
      </GameShell>
    );
  }

  if (!q) {
    const full = answers.filter((a) => a.words >= FULL).length;
    const short = answers.filter((a) => a.words > 0 && a.words < FULL).length;
    const stars = full >= 9 ? 3 : full >= 6 ? 2 : full >= 3 ? 1 : 0;
    return (
      <GameShell id="rapid">
        <GameResult game="rapid" score={full * 25 + short * 10} stars={stars} title={t('{a} of {b} full answers', { a: full, b: answers.length })} detail={{ answered: full }}>
          <ol className="gm-answers">
            {answers.map((a, n) => (
              <li key={n} className={a.words >= FULL ? 'is-ok' : a.words ? 'is-short' : 'is-miss'}>
                <b>{a.q}</b>
                <span>{a.heard ? `“${a.heard}”` : t('No answer')}</span>
              </li>
            ))}
          </ol>
          <div className="gm-btns">
            <Button icon="refresh" onClick={() => setQs(null)}>
              {t('Play again')}
            </Button>
          </div>
        </GameResult>
      </GameShell>
    );
  }

  const last = answers[answers.length - 1];
  return (
    <GameShell id="rapid">
      <section className="gm-stage sp-card gm-center">
        <div className="gm-row gm-row--full">
          <p className="gm-kicker gm-kicker--coral">
            {t('Question')} {i + 1} / {qs.length}
          </p>
          <span className={`gm-clock sp-num ${phase === 'listen' && left <= 3 ? 'is-low' : ''}`}>{phase === 'listen' ? `${left}s` : '—'}</span>
        </div>
        <div className="gm-bar gm-bar--full" aria-hidden="true">
          <span style={{ width: `${(i / qs.length) * 100}%` }} />
        </div>
        <p className="gm-question">{q.text}</p>
        {phase === 'ask' && <p className="gm-muted">{t('Listen…')}</p>}
        {phase === 'listen' && (
          <p className="gm-status">
            <span className="gm-rec" /> {t('Answer now!')}
          </p>
        )}
        {phase === 'heard' && last && (
          <p className={`gm-verdict ${last.words >= FULL ? 'is-right' : 'is-wrong'}`}>
            {last.heard ? `“${last.heard}”` : t('No answer')} {last.words >= FULL ? '✓' : last.words ? `· ${t('Too short')}` : ''}
          </p>
        )}
        <div className="gm-btns">
          {phase === 'listen' && (
            <Button kind="secondary" onClick={() => listenRef.current?.stop()}>
              {t('Done, next')}
            </Button>
          )}
        </div>
      </section>
    </GameShell>
  );
}
