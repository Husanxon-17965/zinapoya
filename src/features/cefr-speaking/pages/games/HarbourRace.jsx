// Harbour Race (spec S15 · Part 1.2): a real picture set (speaking/data/part1_2.js) and its 3 questions as
// 3 legs (45 s, 30 s, 30 s). Talking sails the boat; every comparing phrase fills the sail and pushes it
// (rules: lib/harbour.js). The rival sails steadily; reach the finish first or be ahead at the end.
// Docking early still counts the leg's full time for the rival. A win gives +5 XP.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useT } from '../../../../i18n/index.js';
import { useApp } from '../../../../app/state.jsx';
import { primeSpeech, speak, stopSpeaking, unlockAudio } from '../../../../shared/lib/speech.js';
import { sfx } from '../../../../shared/lib/sound.js';
import { pick, stepsP12 } from '../../../../shared/lib/steps.js';
import { PART1_2 } from '../../../speaking/data/part1_2.js';
import { FINISH, PHRASES, findPhrases, legDistance, raceResult, rivalAt } from '../../lib/harbour.js';
import { update } from '../../lib/store.js';
import { useSpokenAnswer } from '../../lib/useSpokenAnswer.js';
import { ZS_PATHS } from '../../routes.js';
import SpokenAnswer from '../../ui/SpokenAnswer.jsx';
import ZIcon from '../../ui/Icon.jsx';
import './harbour.css';

const laneX = (d) => 26 + (Math.min(FINISH, Math.max(0, d)) / FINISH) * 314;

function Boat({ x, y, hull, sail, fill }) {
  return (
    <g className="zs-hb__boat" style={{ '--bx': `${x}px` }}>
      <g transform={`translate(0 ${y})`}>
        <path d="M0 22h46l-8 10H8Z" fill={hull} />
        <rect x="21" y="-14" width="3" height="36" fill="#F4F1EA" />
        <path d="M24 -12L44 18H24Z" fill="rgba(244,241,234,.25)" />
        {/* the sail fills from the bottom as phrases come */}
        <clipPath id={`sail-${y}`}>
          <path d="M24 -12L44 18H24Z" />
        </clipPath>
        <rect x="24" y={18 - 30 * fill} width="22" height={30 * fill} fill={sail} clipPath={`url(#sail-${y})`} className="zs-hb__sail" />
      </g>
    </g>
  );
}

function Bay({ you, rival, fill, rivalFill }) {
  return (
    <svg viewBox="0 0 400 170" aria-hidden="true" className="zs-hb__svg">
      <defs>
        <linearGradient id="hb-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0E2A47" />
          <stop offset="1" stopColor="#1B4A6B" />
        </linearGradient>
      </defs>
      <rect width="400" height="60" fill="url(#hb-sky)" />
      <path d="M0 60L40 40 70 52 110 30 150 50 190 36 230 54 270 40 320 52 360 34 400 50V60Z" fill="#163A57" />
      <rect y="60" width="400" height="110" fill="#0B2540" />
      {[78, 104, 130, 156].map((y, i) => (
        <path key={y} className="zs-hb__wave" style={{ animationDelay: `${i * 0.4}s` }} d={`M0 ${y}q10 -4 20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0`} fill="none" stroke="rgba(124,195,234,.25)" strokeWidth="2" />
      ))}
      <line x1="0" y1="116" x2="400" y2="116" stroke="rgba(255,255,255,.12)" strokeDasharray="6 6" />
      {/* finish */}
      <line x1="370" y1="64" x2="370" y2="168" stroke="#F4F1EA" strokeWidth="2" strokeDasharray="5 5" />
      <circle cx="370" cy="70" r="6" fill="#FF7A66" />
      <circle cx="370" cy="164" r="6" fill="#FF7A66" />
      <path d="M372 30v28M372 30l16 6-16 6Z" fill="#FFC928" stroke="#FFC928" />
      <Boat x={laneX(rival)} y={68} hull="#C9A227" sail="#F7B538" fill={rivalFill} />
      <Boat x={laneX(you)} y={120} hull="#E05A62" sail="#FF7A66" fill={fill} />
    </svg>
  );
}

export default function HarbourRace() {
  const t = useT();
  const { user: account, addGameScore } = useApp();
  const a = useSpokenAnswer();
  const [race, setRace] = useState(0);
  const set = useMemo(() => pick(PART1_2), [race]);
  const legs = useMemo(() => stepsP12(set), [set]);
  const total = legs.reduce((s, l) => s + l.speak, 0);
  const [phase, setPhase] = useState('intro'); // intro | sail | docked | end
  const [leg, setLeg] = useState(0);
  const [done, setDone] = useState([]); // { text, distance, words, phrases }
  const [legTime, setLegTime] = useState(0);
  const docking = useRef(false);
  const saved = useRef(false);

  const before = done.slice(0, leg).reduce((s, d) => s + d.distance, 0);
  const elapsedBefore = legs.slice(0, leg).reduce((s, l) => s + l.speak, 0);
  const live = phase === 'sail' ? legDistance(a.text) : null;
  const you = phase === 'sail' ? before + live.distance : done.reduce((s, d) => s + d.distance, 0);
  const rival = phase === 'sail' ? rivalAt(elapsedBefore + legTime, total) : rivalAt(legs.slice(0, done.length).reduce((s, l) => s + l.speak, 0), total);
  const step = legs[leg];
  const left = step ? step.speak - legTime : 0;
  const legPhrases = live ? Object.keys(live.phrases).length : 0;
  const used = new Set([...done.flatMap((d) => Object.keys(d.phrases)), ...(live ? Object.keys(live.phrases) : [])]);
  const lastPhraseCount = useRef(0);

  useEffect(() => () => stopSpeaking(), []);

  // A new comparing phrase: a splash.
  useEffect(() => {
    if (legPhrases > lastPhraseCount.current) sfx('pop');
    lastPhraseCount.current = legPhrases;
  }, [legPhrases]);

  // The leg's clock; reaching the finish ends the race at once.
  useEffect(() => {
    if (phase !== 'sail') return undefined;
    // Answer time starts when the question has been read aloud (a.elapsed() is 0 until then).
    const timer = setInterval(() => {
      const el = a.elapsed();
      if (el >= legs[leg].speak) {
        clearInterval(timer);
        setLegTime(legs[leg].speak);
        dock();
      } else setLegTime(el);
    }, 100);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, leg]);
  useEffect(() => {
    if (phase === 'sail' && you >= FINISH) dock();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [you, phase]);

  function sail(n) {
    docking.current = false;
    lastPhraseCount.current = 0;
    setLeg(n);
    setLegTime(0);
    setPhase('sail');
    a.listenAfter(speak(legs[n].tts));
  }

  function start() {
    primeSpeech();
    unlockAudio();
    sfx('start');
    setDone([]);
    saved.current = false;
    sail(0);
  }

  function dock() {
    if (docking.current) return;
    docking.current = true;
    stopSpeaking();
    const text = a.stop();
    const d = { text, ...legDistance(text) };
    const list = [...done.slice(0, leg), d];
    setDone(list);
    const sum = list.reduce((s, x) => s + x.distance, 0);
    if (sum >= FINISH || leg + 1 >= legs.length) return finish(list);
    sfx('whoosh');
    setPhase('docked');
    return undefined;
  }

  function finish(list) {
    const sum = list.reduce((s, x) => s + x.distance, 0);
    const res = raceResult(sum, rivalAt(legs.slice(0, list.length).reduce((s, l) => s + l.speak, 0), total));
    setPhase('end');
    sfx(res === 'win' ? 'win' : 'lose');
    if (saved.current) return;
    saved.current = true;
    if (res === 'win') update((st) => ({ ...st, user: { ...st.user, xpWeek: (st.user.xpWeek || 0) + 5 } }));
    if (account) addGameScore?.('harbour', Math.round(sum), { phrases: [...new Set(list.flatMap((x) => Object.keys(x.phrases)))].length, result: res });
  }

  const Picture = (
    <figure className="zs-hb__pic">
      <img src={set.image} alt={t('The exam pictures: {t}', { t: set.title })} />
      <figcaption>{set.title}</figcaption>
    </figure>
  );
  const Chips = (
    <div className="zs-hb__chips" aria-label={t('Comparing phrases')}>
      {PHRASES.map(([id]) => (
        <span key={id} className={used.has(id) ? 'is-on' : ''}>
          {id}
        </span>
      ))}
    </div>
  );

  if (phase === 'intro') {
    return (
      <div className="zs-page zs-hb">
        <Link to={ZS_PATHS.games} className="zs-help__back">
          <ZIcon name="chevron-left" size={14} stroke={2.4} />
          {t('Games')}
        </Link>
        <section className="zs-card zs-hb__intro">
          <div className="zs-hb__introart">
            <Bay you={0} rival={0} fill={0.2} rivalFill={0.2} />
            {Picture}
          </div>
          <div className="zs-hb__introtext">
            <span className="zs-label">{t('Part 1.2 · comparing')}</span>
            <h1>{t('Harbour Race')}</h1>
            <ol className="zs-hb__rules">
              <li>{t('Three legs: compare the two pictures (45 s), then two quick questions (30 s each).')}</li>
              <li>{t('Talking sails your boat. Every comparing phrase fills your sail and pushes you ahead.')}</li>
              <li>{t('“Both”, “whereas”, “in contrast”, “-er than”, “more … than”: each new one is a big push.')}</li>
              <li>{t('Reach the finish buoy before the yellow boat.')}</li>
            </ol>
            <div className="zs-hb__go">
              <button type="button" className="zs-btn zs-btn--primary" onClick={start}>
                <ZIcon name="play" size={16} />
                {t('Set sail')}
              </button>
              <button type="button" className="zs-btn zs-btn--secondary" onClick={() => setRace((r) => r + 1)}>
                {t('Other pictures')}
              </button>
            </div>
            <label className="zs-hb__typeswitch">
              <input type="checkbox" checked={a.typing} onChange={(e) => a.setTyping(e.target.checked)} disabled={!a.canListen} /> {t('Type my answers instead of speaking')}
            </label>
          </div>
        </section>
      </div>
    );
  }

  if (phase === 'end') {
    const res = raceResult(you, rival);
    return (
      <div className="zs-page zs-hb">
        <section className="zs-card zs-hb__end">
          <span className="zs-label">{t('Race over')}</span>
          <h1>{res === 'win' ? t('First across the line!') : t('The yellow boat wins this time.')}</h1>
          <Bay you={you} rival={rival} fill={1} rivalFill={0.6} />
          <p className="zs-soft">
            {res === 'win' ? t('+5 XP.') : ''} {t('You sailed {a}, the rival {b}. You used {n} different comparing phrases.', { a: Math.round(you), b: Math.round(rival), n: used.size })}
          </p>
          {Chips}
          <ol className="zs-hb__recap">
            {done.map((d, n) => (
              <li key={n}>
                <span className="zs-hb__recapd">+{Math.round(d.distance)}</span>
                <div>
                  <b>{legs[n].prompt}</b>
                  <span className="zs-muted">{d.text ? `“${d.text}”` : t('(no answer)')}</span>
                </div>
              </li>
            ))}
          </ol>
          <div className="zs-hb__go">
            <button
              type="button"
              className="zs-btn zs-btn--primary"
              onClick={() => {
                setRace((r) => r + 1);
                setPhase('intro');
              }}
            >
              {t('Race again')}
            </button>
            <Link to={ZS_PATHS.games} className="zs-btn zs-btn--secondary">
              {t('Back to games')}
            </Link>
          </div>
        </section>
      </div>
    );
  }

  const lastLeg = done[leg];
  return (
    <div className="zs-page zs-hb">
      <div className="zs-hb__top">
        <Link to={ZS_PATHS.games} className="zs-btn zs-btn--secondary">
          {t('Leave')}
        </Link>
        <span className="zs-hb__leg">{t('Leg {n} of {total}', { n: leg + 1, total: legs.length })}</span>
        <span className="zs-hb__dist">
          {t('You {a} · rival {b}', { a: Math.round(you), b: Math.round(rival) })}
        </span>
      </div>
      <div className="zs-hb__layout">
        <div className="zs-hb__left">
          <Bay you={you} rival={rival} fill={Math.min(1, 0.15 + legPhrases * 0.22)} rivalFill={0.5} />
          {Picture}
        </div>
        <section className="zs-card zs-hb__panel" aria-live="polite">
          {phase === 'sail' && (
            <>
              <div className="zs-hb__clockrow">
                <div className="zs-hb__clock" style={{ '--done': `${(legTime / step.speak) * 100}%` }} role="timer" aria-label={t('{n} seconds left', { n: Math.ceil(left) })}>
                  <span>{Math.ceil(left)}</span>
                </div>
                <h2>{step.prompt}</h2>
              </div>
              <SpokenAnswer answer={a} onSubmit={dock} label={t('Dock now')} placeholder={t('Compare: “Both…, whereas…”')} />
              {a.typing && <p className="zs-muted zs-hb__note">{t('Your boat moves as you type.')}</p>}
              {Chips}
            </>
          )}
          {phase === 'docked' && lastLeg && (
            <>
              <div className="zs-hb__docked">{t('Leg {n}: +{d}', { n: leg + 1, d: Math.round(lastLeg.distance) })}</div>
              <p className="zs-soft">
                {Object.keys(lastLeg.phrases).length
                  ? t('Comparing phrases: {p}.', { p: Object.keys(lastLeg.phrases).join(', ') })
                  : t('No comparing phrases this leg. Try “Both pictures…” or “…whereas…”.')}
              </p>
              <p className="zs-hb__said">{lastLeg.text ? `“${lastLeg.text}”` : t('We did not hear an answer.')}</p>
              <button type="button" className="zs-btn zs-btn--primary zs-btn--block" onClick={() => sail(leg + 1)}>
                {t('Next leg')} →
              </button>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
