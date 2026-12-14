// Penalty Shootout (spec S15, game of the day · Part 1.1): pick a corner, the whistle blows, answer a
// real Part 1.1 question in 10 seconds. A full sentence is on target; with a reason it is unstoppable;
// a word or two goes wide (rules: lib/penalty.js). 5 kicks each against the bot.
// Speech: the browser's live recognition (words appear as you speak); "Type instead" always works.
// A win gives +5 XP (spec 4.5); a signed-in score is saved with the site's other game scores.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useT } from '../../../../i18n/index.js';
import { useApp } from '../../../../app/state.jsx';
import { beep, primeSpeech, speak, stopSpeaking, unlockAudio } from '../../../../shared/lib/speech.js';
import { sfx } from '../../../../shared/lib/sound.js';
import { shuffle } from '../../../../shared/lib/steps.js';
import { PART1_1 } from '../../../speaking/data/part1_1.js';
import { KICKS, SECONDS, TARGET, WHY, ZONES, botKick, keeperColumn, kickResult, matchResult, shotQuality } from '../../lib/penalty.js';
import { update } from '../../lib/store.js';
import { useSpokenAnswer } from '../../lib/useSpokenAnswer.js';
import SpokenAnswer from '../../ui/SpokenAnswer.jsx';
import { ZS_PATHS } from '../../routes.js';
import ZIcon from '../../ui/Icon.jsx';
import './penalty.css';

// Where things sit on the 400 × 260 pitch.
const GOAL = { x: 80, y: 46, w: 240, h: 124 };
const zoneCentre = (z) => ({ x: GOAL.x + GOAL.w * (0.17 + z.col * 0.33), y: GOAL.y + GOAL.h * (z.row ? 0.72 : 0.28) });
const SPOT = { x: 200, y: 232 };

export function Pitch({ aim, shot, onAim, canAim }) {
  const t = useT();
  const z = shot ? ZONES[shot.zone] : null;
  // Ball end point: the zone, the keeper's hands (saved) or past the post (wide).
  const target = !shot ? SPOT : shot.result === 'wide' ? { x: z.col === 0 ? 52 : z.col === 2 ? 348 : 200, y: z.col === 1 ? 26 : zoneCentre(z).y } : shot.result === 'saved' ? { x: GOAL.x + GOAL.w * (0.17 + shot.keeper * 0.33), y: 128 } : zoneCentre(z);
  const keeperX = shot ? (shot.keeper - 1) * 70 : 0;
  return (
    <div className={`zs-pen__pitch ${shot ? `is-${shot.result}` : ''}`}>
      <svg viewBox="0 0 400 260" aria-hidden="true" className="zs-pen__svg">
        <defs>
          <linearGradient id="pen-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0c3b54" />
            <stop offset="1" stopColor="#14596b" />
          </linearGradient>
          <pattern id="pen-net" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M0 0L10 10M10 0L0 10" stroke="rgba(255,255,255,.28)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="400" height="150" fill="url(#pen-sky)" />
        {/* the crowd */}
        {Array.from({ length: 40 }, (_, i) => (
          <circle key={i} cx={6 + i * 10} cy={i % 2 ? 30 : 22} r="4" fill={['#FF9F90', '#FFC928', '#5EEAD4', '#B9B0FF', '#7CC3EA'][i % 5]} opacity=".55" />
        ))}
        <rect y="38" width="400" height="6" fill="#0a2a3c" />
        {/* the grass, in stripes */}
        {Array.from({ length: 6 }, (_, i) => (
          <rect key={i} y={150 + i * 19} width="400" height="19" fill={i % 2 ? '#1f8a5b' : '#239a65'} />
        ))}
        <path d="M60 170H340L370 250H30Z" fill="none" stroke="rgba(255,255,255,.5)" strokeWidth="2" />
        <circle cx={SPOT.x} cy={SPOT.y} r="3" fill="#fff" />
        {/* the goal */}
        <rect x={GOAL.x} y={GOAL.y} width={GOAL.w} height={GOAL.h} fill="url(#pen-net)" className="zs-pen__net" />
        <path d={`M${GOAL.x} ${GOAL.y + GOAL.h}V${GOAL.y}H${GOAL.x + GOAL.w}V${GOAL.y + GOAL.h}`} fill="none" stroke="#fff" strokeWidth="6" strokeLinejoin="round" />
        {aim != null && !shot && (
          <circle cx={zoneCentre(ZONES[aim]).x} cy={zoneCentre(ZONES[aim]).y} r="16" fill="none" stroke="#FFC928" strokeWidth="3" strokeDasharray="5 4" className="zs-pen__aim" />
        )}
        {/* the keeper */}
        <g className="zs-pen__keeper" style={{ '--kx': `${keeperX}px`, '--rot': `${shot ? (shot.keeper - 1) * 28 : 0}deg` }}>
          <rect x="186" y="116" width="28" height="40" rx="8" fill="#FF7A66" />
          <circle cx="200" cy="106" r="10" fill="#F2C9A0" />
          <rect x="166" y="118" width="22" height="8" rx="4" fill="#FF7A66" />
          <rect x="212" y="118" width="22" height="8" rx="4" fill="#FF7A66" />
          <circle cx="164" cy="122" r="6" fill="#FFC928" />
          <circle cx="236" cy="122" r="6" fill="#FFC928" />
          <rect x="188" y="154" width="9" height="16" rx="4" fill="#0c2c2e" />
          <rect x="203" y="154" width="9" height="16" rx="4" fill="#0c2c2e" />
        </g>
        {/* the ball */}
        <g className="zs-pen__ball" style={{ '--bx': `${target.x - SPOT.x}px`, '--by': `${target.y - SPOT.y}px`, '--bs': shot ? 0.6 : 1 }}>
          <circle cx={SPOT.x} cy={SPOT.y - 8} r="9" fill="#fff" stroke="#0c2c2e" strokeWidth="1.5" />
          <path d={`M${SPOT.x - 4} ${SPOT.y - 11}l4 -2 4 2 -1.5 4h-5z`} fill="#0c2c2e" />
        </g>
      </svg>
      {/* the six corners to aim at (real buttons, so keyboards and screen readers can aim too) */}
      {canAim && (
        <div className="zs-pen__zones" role="group" aria-label={t('Pick your corner')}>
          {ZONES.map((z) => (
            <button
              key={z.id}
              type="button"
              className="zs-pen__zone"
              aria-pressed={aim === z.id}
              aria-label={t('{row} {col}', { row: z.row ? t('Low') : t('High'), col: [t('left'), t('middle'), t('right')][z.col] })}
              onClick={() => onAim(z.id)}
            />
          ))}
        </div>
      )}
      {shot && (
        <div className={`zs-pen__flash is-${shot.result}`} role="status">
          {shot.result === 'goal' ? t('GOAL!') : shot.result === 'saved' ? t('Saved!') : t('Wide!')}
        </div>
      )}
    </div>
  );
}

function Score({ kicks, round }) {
  const t = useT();
  const { you, bot } = matchResult(kicks);
  const dots = (who) =>
    Array.from({ length: KICKS }, (_, i) => {
      const k = kicks[i];
      const state = !k ? (i === round ? 'now' : '') : who === 'you' ? (k.result === 'goal' ? 'goal' : 'miss') : k.bot === undefined ? '' : k.bot ? 'goal' : 'miss';
      return <span key={i} className={`is-${state}`} />;
    });
  return (
    <div className="zs-pen__score" aria-label={t('You {a}, bot {b}', { a: you, b: bot })}>
      <div className="zs-pen__side">
        <b>{t('You')}</b>
        <div className="zs-pen__dots" aria-hidden="true">
          {dots('you')}
        </div>
      </div>
      <strong className="zs-pen__num" aria-hidden="true">
        {you} : {bot}
      </strong>
      <div className="zs-pen__side is-bot">
        <b>{t('Bot')}</b>
        <div className="zs-pen__dots" aria-hidden="true">
          {dots('bot')}
        </div>
      </div>
    </div>
  );
}

export default function PenaltyShootout() {
  const t = useT();
  const { user: account, addGameScore } = useApp();
  const a = useSpokenAnswer();
  const [match, setMatch] = useState(0);
  const questions = useMemo(() => shuffle(PART1_1).slice(0, KICKS), [match]);
  const [phase, setPhase] = useState('intro'); // intro | aim | speak | shot | end
  const [round, setRound] = useState(0);
  const [kicks, setKicks] = useState([]);
  const [aim, setAim] = useState(null);
  const [left, setLeft] = useState(SECONDS);
  const shooting = useRef(false);
  const saved = useRef(false);
  const q = questions[round];
  const shot = kicks[round] && phase === 'shot' ? kicks[round] : null;

  useEffect(() => () => stopSpeaking(), []);

  // The 10-second clock while answering.
  useEffect(() => {
    if (phase !== 'speak') return undefined;
    // Answer time starts when the question has been read aloud (a.elapsed() is 0 until then).
    const timer = setInterval(() => {
      const rest = SECONDS - a.elapsed();
      if (rest <= 0) {
        clearInterval(timer);
        setLeft(0);
        shoot();
      } else setLeft(rest);
    }, 100);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, round]);

  function startMatch() {
    primeSpeech();
    unlockAudio();
    sfx('start');
    setKicks([]);
    setRound(0);
    setAim(null);
    saved.current = false;
    setPhase('aim');
  }

  function pickCorner(id) {
    if (phase !== 'aim') return;
    sfx('click');
    setAim(id);
    // The whistle, the question read aloud, then the clock and the microphone.
    shooting.current = false;
    setLeft(SECONDS);
    beep(1500, 250);
    setPhase('speak');
    a.listenAfter(speak(q.text));
  }

  function shoot() {
    if (shooting.current) return;
    shooting.current = true;
    stopSpeaking();
    const said = a.stop();
    const quality = shotQuality(said);
    const keeper = keeperColumn(Math.random());
    const result = kickResult(quality, aim, keeper);
    const kick = { q: q.text, said, quality, zone: aim, keeper, result, bot: botKick(Math.random()) };
    sfx('whoosh');
    setTimeout(() => sfx(result === 'goal' ? 'correct' : 'wrong'), 450);
    setKicks((k) => [...k.slice(0, round), kick]);
    setPhase('shot');
  }

  function next() {
    if (round + 1 < KICKS) {
      setRound(round + 1);
      setAim(null);
      setPhase('aim');
      return;
    }
    finish();
  }

  function finish() {
    setPhase('end');
    const res = matchResult(kicks);
    sfx(res.outcome === 'win' ? 'win' : res.outcome === 'draw' ? 'star' : 'lose');
    if (saved.current) return;
    saved.current = true;
    if (res.outcome === 'win') update((s) => ({ ...s, user: { ...s.user, xpWeek: (s.user.xpWeek || 0) + 5 } }));
    if (account) addGameScore?.('penalty', res.you, { goals: res.you, bot: res.bot, kicks: KICKS });
  }

  const result = matchResult(kicks);

  if (phase === 'intro') {
    return (
      <div className="zs-page zs-pen">
        <Link to={ZS_PATHS.games} className="zs-help__back">
          <ZIcon name="chevron-left" size={14} stroke={2.4} />
          {t('Games')}
        </Link>
        <section className="zs-card zs-pen__intro">
          <Pitch aim={null} shot={null} canAim={false} />
          <div className="zs-pen__introtext">
            <span className="zs-label">{t('Game of the day · Part 1.1')}</span>
            <h1>{t('Penalty Shootout')}</h1>
            <ol className="zs-pen__rules">
              <li>{t('Pick a corner. The whistle blows and you hear a real exam question.')}</li>
              <li>{t('Answer in 10 seconds. A full sentence is on target.')}</li>
              <li>{t('Add a reason (“because…”, “for example…”): the keeper cannot save it.')}</li>
              <li>{t('One or two words? Wide. 5 kicks each against the bot.')}</li>
            </ol>
            <div className="zs-pen__go">
              <button type="button" className="zs-btn zs-btn--primary" onClick={startMatch}>
                <ZIcon name="play" size={16} />
                {t('Practise vs bot')}
              </button>
              <button type="button" className="zs-btn zs-btn--secondary" disabled title={t('Live matches come later')}>
                {t('Play live · soon')}
              </button>
            </div>
            {!a.canListen && <p className="zs-muted">{t('This browser cannot listen, so you type your answers.')}</p>}
          </div>
        </section>
      </div>
    );
  }

  if (phase === 'end') {
    return (
      <div className="zs-page zs-pen">
        <section className={`zs-card zs-pen__end is-${result.outcome}`}>
          {result.outcome === 'win' && (
            <div className="zs-confetti" aria-hidden="true">
              {Array.from({ length: 18 }, (_, i) => (
                <span key={i} style={{ left: `${(i * 41) % 100}%`, width: 8, height: 12, background: ['#2DD4BF', '#FFC928', '#FF9F90', '#B9B0FF'][i % 4], animationDuration: '0.6s', animationDelay: `${(i % 6) * 0.02}s` }} />
              ))}
            </div>
          )}
          <span className="zs-label">{t('Full time')}</span>
          <h1>{result.outcome === 'win' ? t('You win!') : result.outcome === 'draw' ? t('A draw!') : t('The bot wins this time.')}</h1>
          <Score kicks={kicks} round={KICKS} />
          <p className="zs-soft">
            {result.outcome === 'win' ? t('+5 XP.') : ''} {result.target ? t('{n} goals: you reached the target of {m}.', { n: result.you, m: TARGET }) : t('Score {m} goals to reach the target. Full sentences with a reason never miss.', { m: TARGET })}
          </p>
          <ol className="zs-pen__recap">
            {kicks.map((k, i) => (
              <li key={i} className={`is-${k.result}`}>
                <span className="zs-pen__recapmark" aria-hidden="true">
                  {k.result === 'goal' ? '⚽' : k.result === 'saved' ? '🧤' : '↗'}
                </span>
                <div>
                  <b>{k.q}</b>
                  <span className="zs-muted">{k.said ? `“${k.said}”` : t('(nothing heard)')}</span>
                  <span>{t(WHY[k.result][k.quality])}</span>
                </div>
              </li>
            ))}
          </ol>
          <div className="zs-pen__go">
            <button
              type="button"
              className="zs-btn zs-btn--primary"
              onClick={() => {
                setMatch((m) => m + 1);
                startMatch();
              }}
            >
              {t('Play again')}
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
    <div className="zs-page zs-pen">
      <div className="zs-pen__top">
        <Link to={ZS_PATHS.games} className="zs-btn zs-btn--secondary">
          {t('Leave')}
        </Link>
        <span className="zs-pen__kick">{t('Kick {n} of {total}', { n: round + 1, total: KICKS })}</span>
        <Score kicks={kicks} round={round} />
      </div>

      <div className="zs-pen__layout">
        <Pitch aim={aim} shot={shot} onAim={pickCorner} canAim={phase === 'aim'} />

        <section className="zs-card zs-pen__panel" aria-live="polite">
          {phase === 'aim' && (
            <>
              <span className="zs-label">{t('Step 1')}</span>
              <h2>{t('Pick your corner')}</h2>
              <p className="zs-soft">{t('Tap a spot in the goal. Then the whistle blows and the question comes.')}</p>
              <label className="zs-pen__typeswitch">
                <input type="checkbox" checked={a.typing} onChange={(e) => a.setTyping(e.target.checked)} disabled={!a.canListen} /> {t('Type my answers instead of speaking')}
              </label>
            </>
          )}

          {phase === 'speak' && (
            <>
              <div className="zs-pen__clock" style={{ '--done': `${((SECONDS - left) / SECONDS) * 100}%` }} role="timer" aria-label={t('{n} seconds left', { n: Math.ceil(left) })}>
                <span>{Math.ceil(left)}</span>
              </div>
              <h2 className="zs-pen__q">{q.text}</h2>
              <SpokenAnswer answer={a} onSubmit={shoot} label={t('Shoot now')} />
              <p className="zs-muted zs-pen__tip">
                {shotQuality(a.text) === 'power' ? t('Power shot ready ⚡') : t('Tip: add “because…” and the keeper cannot save it.')}
              </p>
            </>
          )}

          {phase === 'shot' && shot && (
            <>
              <span className={`zs-pen__result is-${shot.result}`}>{shot.result === 'goal' ? t('Goal') : shot.result === 'saved' ? t('Saved') : t('Wide')}</span>
              <p className="zs-pen__said">{shot.said ? `“${shot.said}”` : t('We did not hear an answer.')}</p>
              <p className="zs-soft">{t(WHY[shot.result][shot.quality])}</p>
              <p className="zs-pen__bot">{shot.bot ? t('The bot shoots… and scores.') : t('The bot shoots… and you save it! 🧤')}</p>
              <button type="button" className="zs-btn zs-btn--primary zs-btn--block" onClick={next}>
                {round + 1 < KICKS ? t('Next kick') : t('Full time')} →
              </button>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
