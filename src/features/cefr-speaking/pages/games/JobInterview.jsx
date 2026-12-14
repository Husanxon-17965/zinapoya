// Job Interview (spec S15 · Part 2): pick a job, then the manager asks 4 questions from real Part 2 cards
// (speaking/data/part2.js), 40 s each. Stories in the past, with a time and a feeling, fill the impression
// meter; 60% gets the job (an offer letter, +5 XP). Rules: lib/interview.js. Answer box: ui/SpokenAnswer.jsx.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useT } from '../../../../i18n/index.js';
import { useApp } from '../../../../app/state.jsx';
import { primeSpeech, speak, stopSpeaking, unlockAudio } from '../../../../shared/lib/speech.js';
import { sfx } from '../../../../shared/lib/sound.js';
import { shuffle } from '../../../../shared/lib/steps.js';
import { PART2 } from '../../../speaking/data/part2.js';
import { HIRED_AT, JOBS, QUESTIONS, SECONDS, answerPoints, hired, impression, interviewTip, reaction } from '../../lib/interview.js';
import { update } from '../../lib/store.js';
import { useSpokenAnswer } from '../../lib/useSpokenAnswer.js';
import { ZS_PATHS } from '../../routes.js';
import SpokenAnswer from '../../ui/SpokenAnswer.jsx';
import ZIcon from '../../ui/Icon.jsx';
import './interview.css';

/** The answer with its past-tense verbs marked. */
function MarkPast({ text, verbs }) {
  if (!text) return null;
  const set = new Set(verbs);
  return text.split(/(\s+)/).map((w, i) => {
    const bare = w.toLowerCase().replace(/[^a-z']/g, '').replace(/'s$/, '');
    return set.has(bare) ? (
      <mark key={i} className="zs-mk-good">
        {w}
      </mark>
    ) : (
      <span key={i}>{w}</span>
    );
  });
}

function Office({ face, ticks }) {
  const mouth = face === 'happy' ? 'M188 92q12 9 24 0' : face === 'unsure' ? 'M190 96q10 -6 20 0' : 'M190 94h20';
  return (
    <svg viewBox="0 0 400 220" aria-hidden="true" className="zs-iv__svg">
      <rect width="400" height="220" fill="#1C2E3A" />
      {/* window with the city */}
      <rect x="250" y="20" width="120" height="80" rx="6" fill="#16294A" stroke="#3B5A7A" strokeWidth="4" />
      <path d="M256 96V70h14v26Z M276 96V56h18v40Z M300 96V64h14v32Z M320 96V48h20v48Z M346 96V66h18v30Z" fill="#2C3F62" />
      <line x1="310" y1="20" x2="310" y2="100" stroke="#3B5A7A" strokeWidth="3" />
      {/* plant */}
      <rect x="28" y="120" width="26" height="26" rx="4" fill="#C9A27A" />
      <path d="M41 122c-14-10-18-30-6-40 4 14 8 24 6 40Z M41 122c12-12 24-22 18-40-8 12-16 24-18 40Z" fill="#2B6A50" />
      {/* the manager */}
      <g className={`zs-iv__boss is-${face}`}>
        <rect x="170" y="104" width="60" height="58" rx="18" fill="#3B5A7A" />
        <path d="M196 106l4 26 4-26Z" fill="#E05A62" />
        <circle cx="200" cy="84" r="20" fill="#F2C9A0" />
        <path d="M180 78a20 20 0 0 1 40 0q-6-10-20-10t-20 10Z" fill="#3B2A20" />
        <circle cx="193" cy="84" r="2.4" fill="#0c2c2e" />
        <circle cx="207" cy="84" r="2.4" fill="#0c2c2e" />
        <path d={mouth} fill="none" stroke="#0c2c2e" strokeWidth="2.4" strokeLinecap="round" />
        <rect x="184" y="70" width="12" height="7" rx="2" fill="none" stroke="#0c2c2e" strokeWidth="1.5" />
        <rect x="204" y="70" width="12" height="7" rx="2" fill="none" stroke="#0c2c2e" strokeWidth="1.5" />
      </g>
      {/* desk with a notepad */}
      <rect x="70" y="150" width="260" height="16" rx="4" fill="#8A5A3C" />
      <rect x="84" y="166" width="10" height="54" fill="#6B4430" />
      <rect x="306" y="166" width="10" height="54" fill="#6B4430" />
      <g transform="translate(240 118) rotate(-8)">
        <rect width="48" height="36" rx="3" fill="#F4F1EA" />
        {ticks.map((ok, i) => (
          <g key={i} transform={`translate(6 ${6 + i * 8})`}>
            <path d={ok ? 'M0 3l2 2 4-5' : 'M0 0l5 5M5 0l-5 5'} stroke={ok ? '#18B888' : '#E05A62'} strokeWidth="1.6" fill="none" />
            <rect x="10" y="1.5" width="26" height="2" fill="#C9C2B4" />
          </g>
        ))}
      </g>
      <rect x="120" y="140" width="36" height="12" rx="2" fill="#2B3B45" />
    </svg>
  );
}

export default function JobInterview() {
  const t = useT();
  const { user: account, addGameScore } = useApp();
  const a = useSpokenAnswer();
  const [round, setRound] = useState(0);
  const questions = useMemo(() => shuffle(PART2).slice(0, QUESTIONS).map((c) => c.questions[0]), [round]);
  const [job, setJob] = useState(null);
  const [phase, setPhase] = useState('intro'); // intro | ask | heard | end
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [left, setLeft] = useState(SECONDS);
  const done = useRef(false);
  const saved = useRef(false);
  const last = answers[i];
  const imp = impression(answers);

  useEffect(() => () => stopSpeaking(), []);

  useEffect(() => {
    if (phase !== 'ask') return undefined;
    // Answer time starts when the question has been read aloud (a.elapsed() is 0 until then).
    const timer = setInterval(() => {
      const rest = SECONDS - a.elapsed();
      if (rest <= 0) {
        clearInterval(timer);
        setLeft(0);
        answer();
      } else setLeft(rest);
    }, 100);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, i]);

  function ask(n) {
    done.current = false;
    setI(n);
    setLeft(SECONDS);
    setPhase('ask');
    a.listenAfter(speak(questions[n]));
  }

  function start() {
    primeSpeech();
    unlockAudio();
    sfx('start');
    setAnswers([]);
    saved.current = false;
    ask(0);
  }

  function answer() {
    if (done.current) return;
    done.current = true;
    stopSpeaking();
    const text = a.stop();
    const r = { text, q: questions[i], ...answerPoints(text) };
    setAnswers((list) => [...list.slice(0, i), r]);
    sfx(reaction(r) === 'happy' ? 'correct' : reaction(r) === 'neutral' ? 'click' : 'wrong');
    setPhase('heard');
  }

  function next() {
    if (i + 1 < QUESTIONS) return ask(i + 1);
    setPhase('end');
    const got = hired(answers);
    sfx(got ? 'win' : 'star');
    if (!saved.current) {
      saved.current = true;
      if (got) update((st) => ({ ...st, user: { ...st.user, xpWeek: (st.user.xpWeek || 0) + 5 } }));
      if (account) addGameScore?.('interview', impression(answers), { job: job.id, hired: got });
    }
    return undefined;
  }

  const ticks = last ? [last.full, last.past.length >= 2, last.time, last.feeling] : [];

  if (phase === 'intro') {
    return (
      <div className="zs-page zs-iv">
        <Link to={ZS_PATHS.games} className="zs-help__back">
          <ZIcon name="chevron-left" size={14} stroke={2.4} />
          {t('Games')}
        </Link>
        <section className="zs-card zs-iv__intro">
          <div className="zs-iv__introart">
            <Office face="neutral" ticks={[]} />
          </div>
          <div className="zs-iv__introtext">
            <span className="zs-label">{t('Part 2 · telling a story')}</span>
            <h1>{t('Job Interview')}</h1>
            <p className="zs-soft">{t('The manager asks {n} questions. Answer each with a short story about yourself ({s} seconds).', { n: QUESTIONS, s: SECONDS })}</p>
            <ul className="zs-iv__rules">
              <li>{t('Tell it in the past: “I went…”, “we decided…”.')}</li>
              <li>{t('Say when it happened: “two years ago”.')}</li>
              <li>{t('Finish with how you felt or what you learned.')}</li>
              <li>{t('Reach {n}% impression and you get the job.', { n: HIRED_AT })}</li>
            </ul>
            <span className="zs-label">{t('Which job?')}</span>
            <div className="zs-iv__jobs" role="radiogroup" aria-label={t('Which job?')}>
              {JOBS.map((j) => (
                <button key={j.id} type="button" role="radio" aria-checked={job?.id === j.id} className="zs-iv__job" onClick={() => setJob(j)}>
                  <span aria-hidden="true">{j.icon}</span>
                  <b>{t(j.name)}</b>
                  <span className="zs-muted">{j.place}</span>
                </button>
              ))}
            </div>
            <div className="zs-iv__go">
              <button type="button" className="zs-btn zs-btn--primary" onClick={start} disabled={!job}>
                <ZIcon name="play" size={16} />
                {job ? t('Knock on the door') : t('Choose a job first')}
              </button>
            </div>
            <label className="zs-iv__typeswitch">
              <input type="checkbox" checked={a.typing} onChange={(e) => a.setTyping(e.target.checked)} disabled={!a.canListen} /> {t('Type my answers instead of speaking')}
            </label>
          </div>
        </section>
      </div>
    );
  }

  if (phase === 'end') {
    const got = hired(answers);
    return (
      <div className="zs-page zs-iv">
        <section className="zs-card zs-iv__end">
          {got ? (
            <div className="zs-iv__letter">
              <span className="zs-iv__stamp" aria-hidden="true">
                {job.icon}
              </span>
              <span className="zs-iv__from">{job.place}</span>
              <h1>{t('You’re hired!')}</h1>
              <p>{t('Dear candidate, we enjoyed your stories. We would like to offer you the job of {j}. You start on Monday!', { j: t(job.name) })}</p>
              <p className="zs-iv__sign">{t('— The manager')}</p>
            </div>
          ) : (
            <div className="zs-iv__letter is-maybe">
              <span className="zs-iv__from">{job.place}</span>
              <h1>{t('Thank you. We will call you.')}</h1>
              <p>{t('The manager needed more stories in the past, with when it happened and how you felt.')}</p>
            </div>
          )}
          <div className="zs-iv__impression">
            <span>{t('Impression')}</span>
            <div className="zs-iv__meter">
              <i style={{ width: `${imp}%` }} className={imp >= HIRED_AT ? 'is-good' : ''} />
              <b style={{ left: `${HIRED_AT}%` }} />
            </div>
            <strong>{imp}%</strong>
          </div>
          <p className="zs-soft">{got ? t('+5 XP.') : t('Get {n}% to be hired.', { n: HIRED_AT })}</p>
          <ol className="zs-iv__recap">
            {answers.map((r, n) => (
              <li key={n}>
                <span className="zs-iv__recapp">+{r.points}</span>
                <div>
                  <b>{r.q}</b>
                  <span>{r.text ? <MarkPast text={r.text} verbs={r.past} /> : t('(no answer)')}</span>
                </div>
              </li>
            ))}
          </ol>
          <div className="zs-iv__go">
            <button
              type="button"
              className="zs-btn zs-btn--primary"
              onClick={() => {
                setRound((r) => r + 1);
                setJob(null);
                setPhase('intro');
              }}
            >
              {t('Another interview')}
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
    <div className="zs-page zs-iv">
      <div className="zs-iv__top">
        <Link to={ZS_PATHS.games} className="zs-btn zs-btn--secondary">
          {t('Leave')}
        </Link>
        <span className="zs-iv__count">{t('Question {n} of {total}', { n: i + 1, total: QUESTIONS })}</span>
        <span className="zs-iv__jobchip">
          {job.icon} {t(job.name)}
        </span>
      </div>

      <div className="zs-iv__layout">
        <div className="zs-iv__left">
          <div className="zs-iv__stage">
            <Office face={phase === 'heard' && last ? reaction(last) : 'neutral'} ticks={phase === 'heard' ? ticks : []} />
            <div className="zs-iv__bubble">
              <span>{t('The manager')}</span>
              <p>{phase === 'heard' && last ? t(reaction(last) === 'happy' ? 'Wonderful story! I can see you in this job.' : reaction(last) === 'neutral' ? 'Thank you. Can you tell me a bit more next time?' : 'Hmm… I did not quite get the story.') : questions[i]}</p>
            </div>
          </div>
          <div className="zs-iv__impression">
            <span>{t('Impression')}</span>
            <div className="zs-iv__meter">
              <i style={{ width: `${imp}%` }} className={imp >= HIRED_AT ? 'is-good' : ''} />
              <b style={{ left: `${HIRED_AT}%` }} />
            </div>
            <strong>{imp}%</strong>
          </div>
        </div>

        <section className="zs-card zs-iv__panel" aria-live="polite">
          {phase === 'ask' && (
            <>
              <div className="zs-iv__clockrow">
                <div className="zs-iv__clock" style={{ '--done': `${((SECONDS - left) / SECONDS) * 100}%` }} role="timer" aria-label={t('{n} seconds left', { n: Math.ceil(left) })}>
                  <span>{Math.ceil(left)}</span>
                </div>
                <h2>{questions[i]}</h2>
              </div>
              <SpokenAnswer answer={a} onSubmit={answer} label={t('That’s my answer')} placeholder={t('Two years ago, I…')} />
              <p className="zs-muted zs-iv__live">{t('Past-tense verbs so far: {n}', { n: answerPoints(a.text).past.length })}</p>
            </>
          )}
          {phase === 'heard' && last && (
            <>
              <div className={`zs-iv__points is-${reaction(last)}`}>+{last.points}</div>
              <ul className="zs-iv__why">
                <li className={last.full ? 'is-ok' : ''}>{last.full ? '✓' : '·'} {t('A full story (25+ words)')}</li>
                <li className={last.past.length >= 2 ? 'is-ok' : ''}>
                  {last.past.length >= 2 ? '✓' : '·'} {t('Past tense: {n} verbs', { n: last.past.length })}
                </li>
                <li className={last.time ? 'is-ok' : ''}>{last.time ? '✓' : '·'} {t('When it happened')}</li>
                <li className={last.feeling ? 'is-ok' : ''}>{last.feeling ? '✓' : '·'} {t('How you felt or what you learned')}</li>
              </ul>
              <p className="zs-iv__said">{last.text ? <MarkPast text={last.text} verbs={last.past} /> : t('We did not hear an answer.')}</p>
              <p className="zs-muted">{t(interviewTip(last))}</p>
              <button type="button" className="zs-btn zs-btn--primary zs-btn--block" onClick={next}>
                {i + 1 < QUESTIONS ? t('Next question') : t('Hear the decision')} →
              </button>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
