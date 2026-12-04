// 03 · Mic check & mode (guide 9, screen 03): shown before every speaking session.
// Left: tap the mic, read one sentence → live wave, "We can hear you clearly", play it back, pick a mic.
// Right: Exam mode / Practice mode, quick tips, "I'm ready — start Part 1.1".
// Everything is checked on the device (instant, works offline); nothing is uploaded.
import { useEffect, useRef, useState } from 'react';
import { useApp } from '../../../app/state.jsx';
import { useT } from '../../../i18n/index.js';
import { checkMicrophone, chosenMicDevice, createSpeakingSession, inAppBrowser, listMicrophones, primeSpeech, setMicDevice, unlockAudio } from '../../../shared/lib/speech.js';
import MicHelp, { InAppWarning } from './MicHelp.jsx';
import SpIcon from '../ui/Icon.jsx';
import { Button, partVar } from '../ui/controls.jsx';
import { MicOrb, Waveform } from '../ui/voice.jsx';
import Prisms from '../ui/Prisms.jsx';
import './readyCheck.css';

const OK_KEY = 'su_mic_ok';
const MAX_SEC = 7;
const today = () => new Date().toISOString().slice(0, 10);
const store = {
  get: (k) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set: (k, v) => {
    try {
      localStorage.setItem(k, v);
    } catch {
      /* storage blocked */
    }
  },
};
export const micTestedToday = () => store.get(OK_KEY) === today();

// Short names for the roadmap pills ("1.2 · Pictures").
const SHORT = { '1.2': 'Pictures', 2: 'Story', 3: 'Argument' };

/** Consecutive steps of the same part become one pill: [{ part, count }]. */
function roadmap(steps) {
  const out = [];
  for (const s of steps) {
    const last = out[out.length - 1];
    if (last && last.part === s.part) last.count++;
    else out.push({ part: s.part, count: 1 });
  }
  return out;
}

/**
 * steps: the session's questions. kind: 'mock' | 'practice' | 'workout' | 'daily' (sets the default mode).
 * onStart(answerMode) — answerMode: 'exam' | 'practice'. Resolves when the session has started.
 */
export default function ReadyCheck({ steps, kind = 'practice', onStart, busy = false, problem = '', onRetry, onSkipProblem }) {
  const t = useT();
  const { user, profile } = useApp() || {};
  const name = (profile?.name || user?.name || '').split(' ')[0];
  const modeKey = kind === 'mock' ? 'zp_mode_mock' : 'zp_mode_practice';
  const [answerMode, setAnswerMode] = useState(() => store.get(modeKey) || (kind === 'mock' ? 'exam' : 'practice'));
  const chooseMode = (m) => {
    setAnswerMode(m);
    store.set(modeKey, m);
  };

  const first = steps[0]?.part || '1.1';
  const pills = roadmap(steps);
  // Always English: the student practises speaking English.
  const sentence = name ? `My name is ${name} and I’m ready to start.` : 'Hello, I’m ready to start my speaking test.';

  return (
    <div className="rc sp-stage">
      <Prisms set="quiet" />
      <header className="rc__head">
        <h1 className="sp-display-l">{t('Let’s check your mic')}</h1>
        <p className="sp-body-l rc__say">
          {t('Say:')} <q>{sentence}</q>
        </p>
        <ol className="rc__road" aria-label={t('Your test today')}>
          {pills.map((p, i) => (
            <li key={i} style={{ '--pc': `var(--sp-part-${partVar(p.part)})`, '--pct': `var(--sp-part-${partVar(p.part)}-text)` }}>
              {p.part} · {p.part === '1.1' ? (p.count === 1 ? t('1 question') : t('{n} questions', { n: p.count })) : t(SHORT[p.part])}
            </li>
          ))}
        </ol>
      </header>

      <div className="rc__grid">
        <MicCheckCard />

        <section className="rc__side" aria-labelledby="rc-mode">
          <h2 id="rc-mode" className="sp-h3">
            {t('Choose how you want to practise')}
          </h2>
          <div className="rc-modes" role="radiogroup" aria-labelledby="rc-mode">
            <ModeCard
              on={answerMode === 'exam'}
              onPick={() => chooseMode('exam')}
              title={t('Exam mode')}
              text={t('Strict timer, no pausing, no hints. Feels like the real test day.')}
              extra={t('Full score report · CEFR level')}
            />
            <ModeCard
              on={answerMode === 'practice'}
              onPick={() => chooseMode('practice')}
              title={t('Practice mode')}
              text={t('Pause when you need, see hints and sample answers, try again as many times as you like.')}
              extra={t('Hints · Retry · Sample answers')}
            />
          </div>

          <div className="rc-tips">
            <h3 className="sp-label">{t('Quick tips')}</h3>
            <ul className="sp-body-s">
              <li>{t('Find a quiet room and close the door.')}</li>
              <li>{t('Keep your phone 20–30 cm from your mouth.')}</li>
              <li>{t('If you don’t know a word, keep talking. Silence costs more.')}</li>
            </ul>
          </div>

          <InAppWarning />
          {problem && <MicHelp status={problem} onRetry={onRetry} onSkip={onSkipProblem} />}

          <Button size="l" className="rc__go" icon="arrow-right" iconSide="right" disabled={busy} onClick={() => onStart(answerMode)}>
            {busy ? t('Checking the microphone…') : t('I’m ready — start {part}', { part: t(`Part ${first}`) })}
          </Button>
          {busy && <p className="sp-body-s rc__allow">{t('If your browser asks to use the microphone, tap “Allow”.')}</p>}
        </section>
      </div>
    </div>
  );
}

function ModeCard({ on, onPick, title, text, extra }) {
  return (
    <button type="button" role="radio" aria-checked={on} className={`rc-mode ${on ? 'is-on' : ''}`} onClick={onPick}>
      <span className="rc-mode__radio" aria-hidden="true" />
      <span className="rc-mode__body">
        <span className="sp-h4 rc-mode__title">{title}</span>
        <span className="sp-body rc-mode__text">{text}</span>
        <span className="sp-label-s rc-mode__extra">{extra}</span>
      </span>
    </button>
  );
}

/**
 * The mic test. idle → listening (stops by itself after the sentence + a short pause, or 7 s)
 * → result: clear | quiet | loud | silent, or blocked (MicHelp explains how to allow the mic).
 */
function MicCheckCard() {
  const t = useT();
  const [stage, setStage] = useState(micTestedToday() ? 'passed' : 'idle'); // idle | passed | listening | result | blocked
  const [issue, setIssue] = useState(null); // null | quiet | loud | silent
  const [blocked, setBlocked] = useState('');
  const [level, setLevel] = useState(0);
  const [levels, setLevels] = useState([]);
  const [url, setUrl] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [mics, setMics] = useState([]);
  const [micId, setMicId] = useState(chosenMicDevice());
  const sessionRef = useRef(null);
  const audioRef = useRef(null);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    listMicrophones().then((l) => alive.current && setMics(l));
    return () => {
      alive.current = false;
      sessionRef.current?.stop();
    };
  }, []);
  useEffect(() => () => url && URL.revokeObjectURL(url), [url]);

  async function test() {
    if (stage === 'listening') return;
    unlockAudio();
    primeSpeech();
    setIssue(null);
    setUrl(null);
    setLevels([]);
    setLevel(0);
    const status = await checkMicrophone();
    if (!alive.current) return;
    if (status !== 'ok') {
      setBlocked(status);
      setStage('blocked');
      return;
    }
    listMicrophones().then((l) => alive.current && setMics(l)); // names show once the mic is allowed
    let spoke = 0;
    let lastAt = Date.now();
    let stopping = false;
    const session = createSpeakingSession({
      onLevel: (lv, silent) => {
        const now = Date.now();
        if (lv > 0.15) spoke += (now - lastAt) / 1000;
        lastAt = now;
        setLevel(lv);
        setLevels((a) => [...a.slice(-55), lv]);
        if (!stopping && spoke > 1.2 && silent > 1.1) {
          stopping = true;
          finish();
        }
      },
    });
    sessionRef.current = session;
    setStage('listening');
    const timer = setTimeout(() => {
      if (!stopping) {
        stopping = true;
        finish();
      }
    }, MAX_SEC * 1000);
    const { status: s } = await session.start();
    if (s !== 'ok' && s !== 'cancelled') {
      clearTimeout(timer);
      sessionRef.current = null;
      setBlocked(s);
      setStage('blocked');
      return;
    }
    async function finish() {
      clearTimeout(timer);
      const rec = await session.stop();
      sessionRef.current = null;
      if (!alive.current) return;
      let found = null;
      if (rec.measured) {
        if (rec.loudSeconds < 0.5) found = 'silent';
        else if (rec.maxRms < 0.035) found = 'quiet';
        else if (rec.maxRms > 0.6) found = 'loud';
      } else if (!rec.blob) found = 'silent';
      setIssue(found);
      setLevel(0);
      setStage('result');
      if (found !== 'silent') store.set(OK_KEY, today());
      if (rec.blob && found !== 'silent') setUrl(URL.createObjectURL(rec.blob));
    }
  }

  const playBack = () => {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) a.play().catch(() => {});
    else a.pause();
  };

  const status =
    stage === 'listening'
      ? { tone: 'coral', icon: 'mic', text: t('Listening… read the sentence') }
      : stage === 'passed'
        ? { tone: 'amber', icon: 'check', text: t('Your mic worked today. Tap to test again.') }
        : stage === 'result' && !issue
          ? { tone: 'amber', icon: 'check', text: t('We can hear you clearly') }
          : stage === 'result' && issue === 'quiet'
            ? { tone: 'amber', icon: 'alert', text: t('We can hear you, but quietly. Move closer or speak louder.') }
            : stage === 'result' && issue === 'loud'
              ? { tone: 'amber', icon: 'alert', text: t('Very loud. Hold the phone a little further away.') }
              : stage === 'result' && issue === 'silent'
                ? { tone: 'rose', icon: 'alert', text: t('We could not hear you.') }
                : { tone: 'muted', icon: 'mic', text: t('Tap the mic and read the sentence aloud') };

  return (
    <section className="rc-mic sp-card" aria-label={t('Microphone check')}>
      <button type="button" className="rc-mic__orb" onClick={test} disabled={stage === 'listening'} aria-label={t('Test my microphone')}>
        <MicOrb active={stage === 'listening'} level={stage === 'listening' ? level : undefined} size={150} />
      </button>
      <Waveform variant={stage === 'listening' ? 'live' : 'played'} progress={stage === 'result' && !issue ? 1 : 0} levels={levels.length > 8 ? levels : undefined} level={stage === 'listening' ? level : undefined} bars={40} />

      <p className={`rc-status rc-status--${status.tone}`} role="status">
        <SpIcon name={status.icon} size={18} />
        {status.text}
      </p>

      {stage === 'result' && issue === 'silent' && (
        <ul className="rc-causes sp-body-s">
          <li>{t('Your microphone is not covered by your finger or phone case, and the phone is not muted.')}</li>
          <li>{t('A call, Zoom, Telegram voice chat or another recording app may be using the microphone — close it.')}</li>
          <li>{t('On a computer: the right microphone is chosen and not muted in the sound settings.')}</li>
          {inAppBrowser() && <li>{t('Open Zinapoya in Chrome or Safari, not inside another app.')}</li>}
        </ul>
      )}
      {stage === 'blocked' && <MicHelp status={blocked} onRetry={test} />}

      {mics.length > 1 && (
        <label className="rc-mic__pick">
          <span className="sp-body-s">{t('Microphone')}</span>
          <select
            value={micId || ''}
            onChange={(e) => {
              setMicId(e.target.value);
              setMicDevice(e.target.value);
            }}
          >
            <option value="">{t('Default microphone')}</option>
            {mics.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
        </label>
      )}

      <div className="rc-mic__btns">
        {url && (
          <>
            <audio ref={audioRef} src={url} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} />
            <Button kind="secondary" icon={playing ? 'pause' : 'play'} onClick={playBack}>
              {playing ? t('Pause') : t('Play back my test')}
            </Button>
          </>
        )}
        {(stage === 'result' || stage === 'passed') && (
          <Button kind="ghost" icon="refresh" onClick={test}>
            {t('Test again')}
          </Button>
        )}
      </div>
    </section>
  );
}
