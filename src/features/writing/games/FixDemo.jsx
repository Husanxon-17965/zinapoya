// Fix the Mistake: a short "watch how to play" demo on the intro card.
// A pointer (a hand on phones, an arrow on computers) taps the wrong word, then the right fix,
// with a caption for each step. It loops until the student presses Start.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useT } from '../../../i18n/index.js';
import { useUz } from '../components/useUz.jsx';

const WORDS = ['My', 'brother', 'go', 'to', 'the', 'library', 'every', 'Sunday.'];
const WRONG = 2; // "go"
const OPTIONS = ['going', 'goes', 'gone'];
const RIGHT = 1; // "goes"

// [phase, how long it lasts in ms]
const TIMELINE = [
  ['rest', 900],
  ['aim1', 900],
  ['tap1', 350],
  ['found', 1100],
  ['aim2', 900],
  ['tap2', 350],
  ['fixed', 3200],
];
const AT_WRONG = new Set(['aim1', 'tap1', 'found']); // the pointer is on "go"; later on "goes"
const STEP_OF = { rest: 0, aim1: 0, tap1: 0, found: 1, aim2: 1, tap2: 1, fixed: 2 };
const CAPTIONS = ['Tap the wrong word', 'Choose the correct version', 'Read why, then press Next'];

const reduced = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export default function FixDemo() {
  const t = useT();
  const [uz] = useUz();
  const [k, setK] = useState(0);
  const [pos, setPos] = useState(null);
  const box = useRef(null);
  const wrongRef = useRef(null);
  const rightRef = useRef(null);
  const phase = TIMELINE[k][0];
  const step = STEP_OF[phase];
  const found = step >= 1;
  const fixed = phase === 'fixed';

  // Move through the timeline; slower and without the moving pointer for reduced motion.
  useEffect(() => {
    const ms = TIMELINE[k][1] * (reduced() ? 1.6 : 1);
    const id = setTimeout(() => setK((n) => (n + 1) % TIMELINE.length), ms);
    return () => clearTimeout(id);
  }, [k]);

  // Where the pointer should be: resting below the sentence, or on the word / option it taps.
  useLayoutEffect(() => {
    const place = () => {
      if (!box.current) return;
      const b = box.current.getBoundingClientRect();
      const target = phase === 'rest' ? null : AT_WRONG.has(phase) ? wrongRef.current : rightRef.current;
      if (!target) {
        setPos({ x: b.width * 0.78, y: b.height * 0.92, w: b.width });
        return;
      }
      const r = target.getBoundingClientRect();
      // Aim at the lower edge so the hand doesn't hide the word it taps.
      setPos({ x: r.left - b.left + Math.min(r.width / 2, 40), y: r.top - b.top + r.height * 0.85, w: b.width });
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [phase]);

  const tapping = phase === 'tap1' || phase === 'tap2';
  // A short note pops up right after each tap.
  const bubble = phase === 'found' ? `❌ ${t('“go” is the wrong word')}` : phase === 'fixed' ? `✅ ${t('Correct!')}` : '';

  return (
    <figure className="fx-demo" aria-label={t('Example: how to play')}>
      <figcaption className="fx-demo__label">👀 {t('Watch: how to play')}</figcaption>
      <ol className="fx-demo__steps">
        {CAPTIONS.map((c, n) => (
          <li key={c} className={n === step ? 'is-on' : n < step ? 'is-done' : ''}>
            <b>{n + 1}</b> <span>{t(c)}</span>
          </li>
        ))}
      </ol>

      <div className="fx-demo__stage" ref={box} aria-hidden="true">
        <div className="fx-demo__sentence">
          {WORDS.map((w, n) => (
            <span
              key={n}
              ref={n === WRONG ? wrongRef : null}
              className={`fx-demo__token ${n === WRONG && found ? (fixed ? 'is-fixed' : 'is-wrong-word') : ''} ${n === WRONG && phase === 'tap1' ? 'is-pressed' : ''}`}
            >
              {n === WRONG && fixed ? OPTIONS[RIGHT] : w}
            </span>
          ))}
        </div>

        <div className={`fx-demo__options ${found ? 'is-shown' : ''}`}>
          {OPTIONS.map((o, n) => (
            <span
              key={o}
              ref={n === RIGHT ? rightRef : null}
              className={`fx-demo__option ${fixed ? (n === RIGHT ? 'is-right' : 'is-dim') : ''} ${n === RIGHT && phase === 'tap2' ? 'is-pressed' : ''}`}
            >
              My brother <strong>{o}</strong> to the library…
            </span>
          ))}
        </div>

        <p className={`fx-demo__why ${fixed ? 'is-shown' : ''}`}>
          💡{' '}
          {uz
            ? 'He/she/it bilan hozirgi oddiy zamonda -s qo‘shiladi: "he goes".'
            : 'He/she/it + present simple needs -s: "he goes".'}
        </p>

        {pos && bubble && (
          <span
            key={phase}
            className={`fx-demo__bubble ${phase === 'fixed' ? 'is-good' : 'is-bad'}`}
            // Keep the note inside the box on narrow phones.
            style={{ left: Math.min(Math.max(pos.x, 100), pos.w - 100), top: pos.y }}
          >
            {bubble}
          </span>
        )}

        {pos && (
          <span className={`fx-demo__pointer ${tapping ? 'is-tapping' : ''}`} style={{ transform: `translate(${pos.x}px, ${pos.y}px)` }}>
            <span className="fx-demo__ripple" />
            <svg className="fx-demo__hand" viewBox="0 0 24 24" width="34" height="34">
              <path
                d="M9 11V4.5a1.5 1.5 0 0 1 3 0V10l.1-1.4a1.5 1.5 0 0 1 3 .2V11l.1-.9a1.5 1.5 0 0 1 3 .3v1.2a1.5 1.5 0 0 1 3 .2V16a6 6 0 0 1-6 6h-1.6a6 6 0 0 1-4.8-2.4L4.6 15a1.6 1.6 0 0 1 2.5-2L9 15z"
                fill="#fff"
                stroke="#12162b"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
            </svg>
            <svg className="fx-demo__arrow" viewBox="0 0 24 24" width="26" height="26">
              <path d="M5 3l14 8.5-6.2 1.3 3.7 6.9-2.6 1.4-3.7-7L5 18z" fill="#fff" stroke="#12162b" strokeWidth="1.5" strokeLinejoin="round" />
            </svg>
          </span>
        )}
      </div>

    </figure>
  );
}
