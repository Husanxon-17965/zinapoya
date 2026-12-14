// Rapid fire, new look (classic game "rapid"): 10 real Part 1.1 questions, 10 seconds each. A full answer
// (4+ words) scores 15 + the seconds left; 3 full answers in a row and you are on fire: points ×2.
// It moves on by itself: when the fuse burns out, or a moment after a full answer stops.
// Rules: lib/classics.js. Score and stars as before, saved as "rapid".
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useT } from '../../../../i18n/index.js';
import { primeSpeech, speak, stopSpeaking, unlockAudio } from '../../../../shared/lib/speech.js';
import { sfx } from '../../../../shared/lib/sound.js';
import { shuffle } from '../../../../shared/lib/steps.js';
import { wordCount } from '../../../games/lib/checks.js';
import { PART1_1 } from '../../../speaking/data/part1_1.js';
import { RAPID, rapidPoints, rapidStars } from '../../lib/classics.js';
import { useSpokenAnswer } from '../../lib/useSpokenAnswer.js';
import { ZS_PATHS } from '../../routes.js';
import ClassicEnd from '../../ui/ClassicEnd.jsx';
import SpokenAnswer from '../../ui/SpokenAnswer.jsx';
import ZIcon from '../../ui/Icon.jsx';
import '../../ui/classic.css';

const SETTLE = 1.2; // seconds of quiet after a full answer before it moves on

export default function RapidFire() {
  const t = useT();
  const a = useSpokenAnswer();
  const [game, setGame] = useState(0);
  const qs = useMemo(() => shuffle(PART1_1).slice(0, RAPID.rounds), [game]);
  const [phase, setPhase] = useState('intro'); // intro | play | pop | end
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [left, setLeft] = useState(RAPID.seconds);
  const done = useRef(false);
  const lastChange = useRef(0);
  const leftRef = useRef(RAPID.seconds);
  const score = answers.reduce((s, x) => s + x.points, 0);
  const streak = answers.length ? answers[answers.length - 1].streak : 0;
  const last = answers[i];

  useEffect(() => () => stopSpeaking(), []);

  // The fuse; and "a full answer, then quiet" moves on early.
  useEffect(() => {
    if (phase !== 'play') return undefined;
    const timer = setInterval(() => {
      const rest = RAPID.seconds - a.elapsed();
      leftRef.current = rest;
      setLeft(rest);
      const settled = !a.typing && wordCount(a.text) >= RAPID.full && (Date.now() - lastChange.current) / 1000 >= SETTLE;
      if (rest <= 0 || settled) {
        clearInterval(timer);
        answer();
      }
    }, 100);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, i, a.text, a.typing]);
  useEffect(() => {
    lastChange.current = Date.now();
  }, [a.text]);

  function ask(n) {
    done.current = false;
    setI(n);
    setLeft(RAPID.seconds);
    leftRef.current = RAPID.seconds;
    setPhase('play');
    a.listenAfter(speak(qs[n].text, { rate: 1 }));
  }

  function start() {
    primeSpeech();
    unlockAudio();
    sfx('start');
    setAnswers([]);
    ask(0);
  }

  function answer() {
    if (done.current) return;
    done.current = true;
    stopSpeaking();
    const text = a.stop();
    const r = { q: qs[i].text, text, ...rapidPoints(text, Math.max(0, leftRef.current), streak) };
    setAnswers((list) => [...list.slice(0, i), r]);
    sfx(r.onFire ? 'combo' : r.full ? 'correct' : r.points ? 'pop' : 'wrong');
    setPhase('pop');
    setTimeout(() => (i + 1 < RAPID.rounds ? ask(i + 1) : setPhase('end')), 900);
  }

  if (phase === 'intro') {
    return (
      <div className="zs-page zs-cl">
        <Link to={ZS_PATHS.games} className="zs-help__back">
          <ZIcon name="chevron-left" size={14} stroke={2.4} />
          {t('Games')}
        </Link>
        <section className="zs-card zs-cl__intro zs-rf__intro">
          <div className="zs-rf__hero" aria-hidden="true">
            <span>⚡</span>
            <b>10 × 10s</b>
          </div>
          <div className="zs-cl__introtext">
            <span className="zs-label">{t('Classic · Part 1.1 quick answers')}</span>
            <h1>{t('Rapid fire')}</h1>
            <ul>
              <li>{t('10 real Part 1.1 questions, 10 seconds each. No time to think, like the warm-up on exam day.')}</li>
              <li>{t('A full answer (4+ words) scores 15, plus 1 point for every second left.')}</li>
              <li>{t('3 full answers in a row: you are on fire, points ×2!')}</li>
              <li>{t('It moves on by itself when you finish an answer.')}</li>
            </ul>
            <div className="zs-cl__go">
              <button type="button" className="zs-btn zs-btn--primary" onClick={start}>
                <ZIcon name="play" size={16} />
                {t('Start')}
              </button>
            </div>
            <label className="zs-cl__typeswitch">
              <input type="checkbox" checked={a.typing} onChange={(e) => a.setTyping(e.target.checked)} disabled={!a.canListen} /> {t('Type my answers instead of speaking')}
            </label>
          </div>
        </section>
      </div>
    );
  }

  if (phase === 'end') {
    const full = answers.filter((x) => x.full).length;
    return (
      <div className="zs-page zs-cl">
        <ClassicEnd
          game="rapid"
          score={score}
          stars={rapidStars(full)}
          title={t('{a} of {b} full answers', { a: full, b: answers.length })}
          detail={{ answered: full }}
          onAgain={() => {
            setGame((g) => g + 1);
            setPhase('intro');
          }}
        >
          <ol className="zs-cl__list">
            {answers.map((x, n) => (
              <li key={n} className={x.full ? 'is-ok' : x.points ? 'is-short' : 'is-miss'}>
                <span className="zs-cl__pts">+{x.points}</span>
                <div>
                  <b>{x.q}</b>
                  <span className="zs-muted">{x.text ? `“${x.text}”` : t('No answer')}</span>
                </div>
              </li>
            ))}
          </ol>
        </ClassicEnd>
      </div>
    );
  }

  return (
    <div className="zs-page zs-cl">
      <div className="zs-cl__top">
        <Link to={ZS_PATHS.games} className="zs-btn zs-btn--secondary">
          {t('Leave')}
        </Link>
        <span className="zs-cl__count">{t('Question {n} of {total}', { n: i + 1, total: RAPID.rounds })}</span>
        <span className="zs-rf__score">
          <b>{score}</b> {t('points')}
        </span>
        {streak >= 2 && <span className={`zs-rf__streak ${streak >= RAPID.streakAt ? 'is-fire' : ''}`}>{streak >= RAPID.streakAt ? t('🔥 On fire ×2') : t('{n} in a row', { n: streak })}</span>}
      </div>

      <section className="zs-card zs-rf__stage" aria-live="polite">
        <div className="zs-rf__fuse" aria-hidden="true">
          <span style={{ width: `${Math.max(0, left / RAPID.seconds) * 100}%` }} />
          <i style={{ left: `${Math.max(0, left / RAPID.seconds) * 100}%` }} />
        </div>
        <p key={i} className="zs-rf__q">
          {qs[i].text}
        </p>
        {phase === 'pop' && last ? (
          <div className={`zs-rf__pop ${last.full ? 'is-ok' : last.points ? 'is-short' : 'is-miss'}`}>
            <b>{last.points ? `+${last.points}` : t('Missed')}</b>
            <span>{last.onFire ? t('On fire! ×2') : last.full ? t('Full answer') : last.points ? t('Too short') : t('No answer')}</span>
          </div>
        ) : (
          <SpokenAnswer answer={a} onSubmit={answer} label={t('Next ⏎')} placeholder={t('A quick full answer…')} />
        )}
      </section>
    </div>
  );
}
