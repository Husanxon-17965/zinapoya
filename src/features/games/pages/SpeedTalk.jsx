// Speed talk: 1 minute on a question, no stopping. A pause of 3 seconds costs a life (3 lives).
// Uses the microphone level only (no speech-to-text), so it works in every browser with a microphone.
import { useEffect, useRef, useState } from 'react';
import { useT } from '../../../i18n/index.js';
import { createSpeakingSession, speak, stopSpeaking } from '../../../shared/lib/speech.js';
import { pick } from '../../../shared/lib/steps.js';
import { sfx } from '../../../shared/lib/sound.js';
import { PART1_1 } from '../../speaking/data/part1_1.js';
import { Button } from '../../speaking/ui/controls.jsx';
import SpIcon from '../../speaking/ui/Icon.jsx';
import { VOCAB } from '../../words/data/vocab.js';
import GameResult from '../components/GameResult.jsx';
import GameShell from '../components/GameShell.jsx';

const SECONDS = 60;
const LIVES = 3;
const PAUSE = 3; // seconds of silence that cost a life
const GRACE = 4; // seconds to start talking

const QUESTIONS = [...PART1_1.map((q) => q.text), ...VOCAB.flatMap((tp) => tp.questions)];
const MIC_ERRORS = {
  blocked: 'The microphone is blocked. Allow the microphone for this site, then try again.',
  'no-mic': 'No microphone was found. Connect one and try again.',
  busy: 'Another app is using the microphone. Close it and try again.',
  unsupported: 'This browser cannot use the microphone.',
};

export default function SpeedTalk() {
  const t = useT();
  const [question, setQuestion] = useState(() => pick(QUESTIONS));
  const [phase, setPhase] = useState('ready'); // ready | talk | done
  const [lives, setLives] = useState(LIVES);
  const [left, setLeft] = useState(SECONDS);
  const [level, setLevel] = useState(0);
  const [silent, setSilent] = useState(0);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const sessionRef = useRef(null);
  const stateRef = useRef({ lives: LIVES, inPause: false, startedAt: 0, pauses: 0, ended: false });

  useEffect(
    () => () => {
      stateRef.current.ended = true;
      sessionRef.current?.stop();
      stopSpeaking();
    },
    [],
  );

  async function end(outOfLives = false) {
    const st = stateRef.current;
    if (st.ended) return;
    st.ended = true;
    clearInterval(st.timer);
    const res = await sessionRef.current?.stop();
    const seconds = Math.min(SECONDS, Math.round((Date.now() - st.startedAt) / 1000));
    setResult({ seconds, pauses: st.pauses, lives: st.lives, talked: Math.round(res?.loudSeconds || 0), outOfLives });
    setPhase('done');
  }

  async function start() {
    setError('');
    stopSpeaking();
    const st = { lives: LIVES, inPause: false, startedAt: Date.now(), pauses: 0, ended: false };
    stateRef.current = st;
    setLives(LIVES);
    setLeft(SECONDS);
    setSilent(0);
    const session = createSpeakingSession({
      onLevel: (lv, quiet) => {
        if (st.ended) return;
        setLevel(lv);
        setSilent(quiet);
        const since = (Date.now() - st.startedAt) / 1000;
        if (since < GRACE) return;
        if (quiet >= PAUSE && !st.inPause) {
          st.inPause = true;
          st.lives -= 1;
          st.pauses += 1;
          setLives(st.lives);
          sfx(st.lives > 0 ? 'wrong' : 'lose');
          if (st.lives <= 0) end(true);
        } else if (quiet < 0.4) st.inPause = false;
      },
    });
    sessionRef.current = session;
    const { status } = await session.start();
    if (status !== 'ok') {
      st.ended = true;
      session.stop();
      setError(t(MIC_ERRORS[status] || 'The microphone did not start. Try again.'));
      return;
    }
    st.startedAt = Date.now();
    setPhase('talk');
    sfx('click');
    st.timer = setInterval(() => {
      const l = Math.max(0, SECONDS - Math.floor((Date.now() - st.startedAt) / 1000));
      setLeft(l);
      if (l === 0) end();
    }, 250);
  }

  if (phase === 'done' && result) {
    const score = result.seconds * 4 + result.lives * 20;
    const early = result.outOfLives || result.seconds < SECONDS;
    const stars = early ? (result.seconds >= 40 ? 1 : 0) : result.lives === 3 ? 3 : result.lives === 2 ? 2 : 1;
    return (
      <GameShell id="speed">
        <GameResult
          game="speed"
          score={score}
          stars={stars}
          title={result.outOfLives ? t('Out of lives after {n} seconds', { n: result.seconds }) : result.seconds < SECONDS ? t('You stopped after {n} seconds', { n: result.seconds }) : result.pauses === 0 ? t('One minute, no long pauses!') : t('You made it to the end!')}
          detail={{ pauses: result.pauses, seconds: result.seconds }}
        >
          <p className="gm-muted">
            {t('Long pauses: {n}', { n: result.pauses })} · {t('Time with your voice: {n}s', { n: result.talked })}
          </p>
          <p className="gm-tip">{t('When you need time to think, use a filler phrase instead of silence: “Let me think…”, “That’s a good question…”, “What I mean is…”')}</p>
          <div className="gm-btns">
            <Button icon="refresh" onClick={() => setPhase('ready')}>
              {t('Play again')}
            </Button>
            <Button
              kind="secondary"
              onClick={() => {
                setQuestion(pick(QUESTIONS));
                setPhase('ready');
              }}
            >
              {t('New question')}
            </Button>
          </div>
        </GameResult>
      </GameShell>
    );
  }

  const warn = phase === 'talk' && silent >= 1.5 && (Date.now() - stateRef.current.startedAt) / 1000 >= GRACE;
  return (
    <GameShell id="speed" how={t('Talk about the question for one minute without stopping. If you are silent for 3 seconds, you lose a life. You have 3 lives.')}>
      <section className={`gm-stage sp-card gm-speed ${warn ? 'is-warn' : ''}`}>
        <div className="gm-row">
          <div className="gm-hearts" aria-label={t('{n} lives left', { n: lives })}>
            {Array.from({ length: LIVES }, (_, n) => (
              <span key={n} className={n < lives ? 'is-on' : ''}>
                <SpIcon name="heart" size={26} />
              </span>
            ))}
          </div>
          <span className={`gm-clock sp-num ${phase === 'talk' && left <= 10 ? 'is-low' : ''}`}>{left}s</span>
        </div>
        <p className="gm-kicker">{t('Your question')}</p>
        <p className="gm-sentence">{question}</p>
        {phase === 'talk' && (
          <>
            <div className="gm-meter" aria-hidden="true">
              <span style={{ width: `${Math.round(level * 100)}%` }} />
            </div>
            <p className={`gm-status ${warn ? 'is-warn' : ''}`} aria-live="polite">
              {warn ? t('Keep talking! {n}…', { n: Math.max(1, Math.ceil(PAUSE - silent)) }) : t('Good, keep going.')}
            </p>
          </>
        )}
        {error && <p className="notice notice--warn">{error}</p>}
        <div className="gm-btns">
          {phase === 'ready' && (
            <>
              <Button kind="secondary" icon="speaker" onClick={() => speak(question)}>
                {t('Hear the question')}
              </Button>
              <Button kind="secondary" icon="refresh" onClick={() => setQuestion(pick(QUESTIONS))}>
                {t('New question')}
              </Button>
              <Button kind="voice" icon="mic" onClick={start}>
                {t('Start talking')}
              </Button>
            </>
          )}
          {phase === 'talk' && (
            <Button kind="secondary" onClick={() => end()}>
              {t('Stop')}
            </Button>
          )}
        </div>
      </section>
    </GameShell>
  );
}
