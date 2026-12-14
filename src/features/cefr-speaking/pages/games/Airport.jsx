// Airport (spec S15 · Part 1.1 real moments): check-in, security, passport control, the gate. At each one the
// staff ask an airport question and a real Part 1.1 question (speaking/data/part1_1.js). A clear answer (a full
// sentence about you) moves you on; an unclear one is asked again; after 2 misses the staff help (−15 s).
// One boarding clock (150 s, running only while you answer). Make the plane: ★–★★★ and +5 XP.
// Rules: lib/airport.js. Answer box: ui/SpokenAnswer.jsx.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useT } from '../../../../i18n/index.js';
import { useApp } from '../../../../app/state.jsx';
import { primeSpeech, speak, stopSpeaking, unlockAudio } from '../../../../shared/lib/speech.js';
import { sfx } from '../../../../shared/lib/sound.js';
import { pick, shuffle } from '../../../../shared/lib/steps.js';
import { PART1_1 } from '../../../speaking/data/part1_1.js';
import { BOARDING, CHECKPOINTS, DESTINATIONS, MAX_TRIES, PENALTY, askAgain, clearAnswer, tripResult } from '../../lib/airport.js';
import { update } from '../../lib/store.js';
import { useSpokenAnswer } from '../../lib/useSpokenAnswer.js';
import { ZS_PATHS } from '../../routes.js';
import SpokenAnswer from '../../ui/SpokenAnswer.jsx';
import ZIcon from '../../ui/Icon.jsx';
import './airport.css';

const mmss = (s) => {
  // Round up first, then split: 119.6 s is 2:00, not 1:00.
  const v = Math.max(0, Math.ceil(s));
  return `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`;
};
const boardStatus = (left) => (left <= 0 ? 'CLOSED' : left <= 30 ? 'GATE CLOSING' : left <= 60 ? 'LAST CALL' : 'BOARDING');

function Terminal({ stage, left, dest, staff, takeoff }) {
  const status = takeoff === 'up' ? 'DEPARTED' : boardStatus(left);
  const walkerX = 40 + stage * 92;
  return (
    <svg viewBox="0 0 400 210" aria-hidden="true" className="zs-ap__svg">
      <rect width="400" height="210" fill="#173A5A" />
      {/* big windows with the plane outside */}
      <rect x="0" y="52" width="400" height="80" fill="#1F4E78" />
      {[0, 80, 160, 240, 320].map((x) => (
        <rect key={x} x={x} y="52" width="4" height="80" fill="#2A4155" />
      ))}
      <g className={`zs-ap__plane ${takeoff ? `is-${takeoff}` : ''}`}>
        <path d="M250 110l90 -4 18 -10 6 2 -8 12 20 2 4 6 -30 4 -96 4Z" fill="#F2F6FA" />
        <path d="M300 104l-14 -18h10l24 16Z M296 112l-10 14h10l18 -12Z" fill="#C9D4E3" />
        <circle cx="270" cy="108" r="1.6" fill="#7CC3EA" />
        <circle cx="280" cy="108" r="1.6" fill="#7CC3EA" />
        <circle cx="290" cy="107" r="1.6" fill="#7CC3EA" />
        <text x="318" y="108" fontSize="6" fontWeight="800" fill="#E05A62">ZP</text>
      </g>
      {/* departures board */}
      <rect x="110" y="8" width="180" height="36" rx="4" fill="#0B1424" />
      <text x="120" y="22" fontSize="9" fontWeight="700" fill="#FFC928" fontFamily="monospace">
        ZP 404 · {dest.toUpperCase()}
      </text>
      <text x="120" y="36" fontSize="9" fontWeight="700" fill={status === 'BOARDING' ? '#5EEAD4' : status === 'CLOSED' ? '#FF5A4A' : '#FFC928'} fontFamily="monospace" className={status === 'LAST CALL' || status === 'GATE CLOSING' ? 'zs-ap__blink' : ''}>
        GATE B12 · {status}
      </text>
      {/* floor and the path through the checkpoints */}
      <rect y="132" width="400" height="78" fill="#2A4155" />
      <line x1="40" y1="186" x2="316" y2="186" stroke="#3B5A7A" strokeWidth="6" strokeLinecap="round" />
      {CHECKPOINTS.map((c, i) => (
        <g key={c.id}>
          <circle cx={40 + i * 92} cy="186" r="9" fill={i < stage ? '#2DD4BF' : i === stage ? c.colour : '#3B5A7A'} />
          <text x={40 + i * 92} y="205" fontSize="7" textAnchor="middle" fill="#C9D4E3" fontWeight="700">
            {c.name}
          </text>
        </g>
      ))}
      {/* the staff member at the current desk */}
      {staff && (
        <g>
          <rect x="200" y="140" width="80" height="22" rx="4" fill="#8A6A4E" />
          <circle cx="240" cy="122" r="9" fill="#F2C9A0" />
          <rect x="230" y="131" width="20" height="12" rx="4" fill={staff.colour} />
          <rect x="232" y="112" width="16" height="5" rx="2" fill={staff.colour} />
        </g>
      )}
      {/* you, with your suitcase */}
      <g className="zs-ap__walker" style={{ '--wx': `${walkerX}px` }}>
        <circle cx="0" cy="150" r="7" fill="#F2C9A0" />
        <rect x="-6" y="157" width="12" height="18" rx="4" fill="#FF7A66" />
        <rect x="8" y="166" width="10" height="12" rx="2" fill="#B9B0FF" />
        <line x1="13" y1="166" x2="13" y2="160" stroke="#B9B0FF" strokeWidth="1.5" />
      </g>
    </svg>
  );
}

export default function Airport() {
  const t = useT();
  const { user: account, addGameScore } = useApp();
  const a = useSpokenAnswer();
  const [trip, setTrip] = useState(0);
  const dest = useMemo(() => pick(DESTINATIONS), [trip]);
  const questions = useMemo(() => {
    const bank = shuffle(PART1_1).slice(0, CHECKPOINTS.length);
    return CHECKPOINTS.flatMap((c, i) => [{ stage: i, text: c.ask.replace('Where are you flying today', `You are flying to ${dest} today`).replace(', and why?', '. Why are you going?'), airport: true }, { stage: i, text: bank[i].text }]);
  }, [trip, dest]);
  const [phase, setPhase] = useState('intro'); // intro | play | end
  const [q, setQ] = useState(0);
  const [tries, setTries] = useState(0);
  const [reply, setReply] = useState('');
  const [log, setLog] = useState([]);
  const [left, setLeft] = useState(BOARDING);
  const leftRef = useRef(BOARDING);
  const busy = useRef(false);
  const saved = useRef(false);
  const cur = questions[q];
  const stage = cur ? cur.stage : CHECKPOINTS.length;
  const staff = cur ? CHECKPOINTS[cur.stage] : null;

  useEffect(() => () => stopSpeaking(), []);

  // The boarding clock: it runs while you answer.
  useEffect(() => {
    if (phase !== 'play') return undefined;
    let prev = Date.now();
    const timer = setInterval(() => {
      const now = Date.now();
      // The clock waits while a question is read aloud.
      if (!a.isReading()) leftRef.current = Math.max(0, leftRef.current - (now - prev) / 1000);
      prev = now;
      setLeft(leftRef.current);
      if (leftRef.current <= 0) {
        clearInterval(timer);
        end(false);
      }
    }, 100);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  function askQ(n, line = '') {
    busy.current = false;
    setQ(n);
    setReply(line);
    a.listenAfter(speak(questions[n].text));
  }

  function start() {
    primeSpeech();
    unlockAudio();
    sfx('start');
    leftRef.current = BOARDING;
    setLeft(BOARDING);
    setLog([]);
    setTries(0);
    saved.current = false;
    setPhase('play');
    askQ(0);
  }

  function submit() {
    if (busy.current) return;
    busy.current = true;
    stopSpeaking();
    const text = a.stop();
    const c = clearAnswer(text);
    if (!c.ok && tries + 1 < MAX_TRIES) {
      sfx('wrong');
      setTries(tries + 1);
      askQ(q, askAgain(c));
      return;
    }
    let line = c.reason ? 'Great answer, thank you!' : 'Thank you. Next, please.';
    if (!c.ok) {
      leftRef.current = Math.max(0, leftRef.current - PENALTY);
      setLeft(leftRef.current);
      line = `Let me help you… (−${PENALTY} s)`;
      sfx('wrong');
    } else sfx(c.reason ? 'coin' : 'correct');
    setLog((l) => [...l, { q: cur.text, text, ok: c.ok }]);
    setTries(0);
    if (q + 1 >= questions.length) return end(true, [...log, { q: cur.text, text, ok: c.ok }]);
    if (leftRef.current <= 0) return end(false);
    return askQ(q + 1, line);
  }

  function end(reached, finalLog = log) {
    stopSpeaking();
    a.stop();
    const r = tripResult(reached ? questions.length : finalLog.length, leftRef.current);
    setPhase('end');
    sfx(r.flew ? 'win' : 'lose');
    if (saved.current) return;
    saved.current = true;
    if (r.flew) update((st) => ({ ...st, user: { ...st.user, xpWeek: (st.user.xpWeek || 0) + 5 } }));
    if (account) addGameScore?.('airport', r.left, { stars: r.stars, dest, flew: r.flew });
  }

  if (phase === 'intro') {
    return (
      <div className="zs-page zs-ap">
        <Link to={ZS_PATHS.games} className="zs-help__back">
          <ZIcon name="chevron-left" size={14} stroke={2.4} />
          {t('Games')}
        </Link>
        <section className="zs-card zs-ap__intro">
          <div className="zs-ap__introart">
            <Terminal stage={0} left={BOARDING} dest={dest} staff={null} />
          </div>
          <div className="zs-ap__introtext">
            <span className="zs-label">{t('Part 1.1 · real moments')}</span>
            <h1>{t('Airport')}</h1>
            <p className="zs-soft">{t('Your flight to {d} leaves soon. Get through check-in, security, passport control and the gate.', { d: dest })}</p>
            <ul className="zs-ap__rules">
              <li>{t('At each one you answer 2 questions, one of them a real exam question.')}</li>
              <li>{t('A full sentence about you (“I…”, “My…”) moves you on.')}</li>
              <li>{t('Unclear? They ask again. Twice unclear and they help you, but it costs {n} seconds.', { n: PENALTY })}</li>
              <li>{t('Boarding closes in {m}. Make the plane!', { m: mmss(BOARDING) })}</li>
            </ul>
            <div className="zs-ap__go">
              <button type="button" className="zs-btn zs-btn--primary" onClick={start}>
                <ZIcon name="play" size={16} />
                {t('Go to check-in')}
              </button>
              <button type="button" className="zs-btn zs-btn--secondary" onClick={() => setTrip((x) => x + 1)}>
                {t('Another flight')}
              </button>
            </div>
            <label className="zs-ap__typeswitch">
              <input type="checkbox" checked={a.typing} onChange={(e) => a.setTyping(e.target.checked)} disabled={!a.canListen} /> {t('Type my answers instead of speaking')}
            </label>
          </div>
        </section>
      </div>
    );
  }

  if (phase === 'end') {
    const r = tripResult(log.length >= questions.length ? questions.length : log.length, leftRef.current);
    return (
      <div className="zs-page zs-ap">
        <section className="zs-card zs-ap__end">
          <span className="zs-label">{r.flew ? t('Boarding complete') : t('Gate closed')}</span>
          <h1>{r.flew ? t('Have a great trip to {d}!', { d: dest }) : t('The plane left without you.')}</h1>
          <Terminal stage={r.flew ? CHECKPOINTS.length - 1 : stage} left={leftRef.current} dest={dest} staff={null} takeoff={r.flew ? 'up' : 'away'} />
          {r.flew ? (
            <p className="zs-ap__stars" aria-label={t('{n} of 3 stars', { n: r.stars })}>
              {[0, 1, 2].map((n) => (
                <span key={n} className={n < r.stars ? '' : 'is-off'} aria-hidden="true">
                  ★
                </span>
              ))}
              <span className="zs-soft">{t('{s} seconds to spare · +5 XP', { s: r.left })}</span>
            </p>
          ) : (
            <p className="zs-soft">{t('Answer faster in full sentences about you (“I…”, “My…”), and you will make it next time.')}</p>
          )}
          <ol className="zs-ap__recap">
            {log.map((l, n) => (
              <li key={n} className={l.ok ? 'is-ok' : 'is-help'}>
                <span aria-hidden="true">{l.ok ? '✓' : '↺'}</span>
                <div>
                  <b>{l.q}</b>
                  <span className="zs-muted">{l.text ? `“${l.text}”` : t('(no answer)')}</span>
                </div>
              </li>
            ))}
          </ol>
          <div className="zs-ap__go">
            <button
              type="button"
              className="zs-btn zs-btn--primary"
              onClick={() => {
                setTrip((x) => x + 1);
                setPhase('intro');
              }}
            >
              {t('Book another flight')}
            </button>
            <Link to={ZS_PATHS.games} className="zs-btn zs-btn--secondary">
              {t('Back to games')}
            </Link>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="zs-page zs-ap">
      <div className="zs-ap__top">
        <Link to={ZS_PATHS.games} className="zs-btn zs-btn--secondary">
          {t('Leave')}
        </Link>
        <span className="zs-ap__where">
          {t(staff.name)} · {t('question {n} of 2', { n: (q % 2) + 1 })}
        </span>
        <span className={`zs-ap__clock ${left <= 30 ? 'is-low' : left <= 60 ? 'is-warn' : ''}`} role="timer" aria-label={t('Boarding closes in {t}', { t: mmss(left) })}>
          {t('Boarding closes in')} <b>{mmss(left)}</b>
        </span>
      </div>
      <div className="zs-ap__layout">
        <div className="zs-ap__left">
          <Terminal stage={stage} left={left} dest={dest} staff={staff} />
        </div>
        <section className="zs-card zs-ap__panel" aria-live="polite">
          <div className="zs-ap__bubble" style={{ '--staff': staff.colour }}>
            <span>{t(staff.staff)}</span>
            {reply && <em className={reply.startsWith('Sorry') || reply.startsWith('Let') ? 'is-again' : ''}>{t(reply)}</em>}
            <p>{cur.text}</p>
          </div>
          {tries > 0 && <p className="zs-ap__tries">{t('Try {n} of {m}', { n: tries + 1, m: MAX_TRIES })}</p>}
          <SpokenAnswer answer={a} onSubmit={submit} label={t('Answer')} placeholder={t('I… / My…')} />
        </section>
      </div>
    </div>
  );
}
