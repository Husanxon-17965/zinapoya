// Fix the Mistake (plan 7 #3): find the wrong word, then choose the fix.
// Your own mistakes from the Mistake Bank come first, then common mistakes of Uzbek learners.
import { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../../../app/state.jsx';
import { api } from '../../../shared/lib/api.js';
import { useT } from '../../../i18n/index.js';
import { sfx } from '../../../shared/lib/sound.js';
import { shuffle } from '../../../shared/lib/steps.js';
import useCountdown from '../../speaking/components/useCountdown.js';
import { useUz } from '../components/useUz.jsx';
import { typeName } from '../components/MarkedText.jsx';
import { FIXES } from './data.js';
import { ownItems, spanOf, showFix } from './ownMistakes.js';
import FixDemo from './FixDemo.jsx';
import { GameEnd, GameIntro, Hud, comboPoints, starsFor } from './GameFrame.jsx';

const GAME = 'w-fix';
const ITEMS = 8;
const MINE = 4; // at most this many from the student's own mistakes
const SECONDS = 150;
const COLOR = '#ea580c';

const tokens = (s) => [...s.matchAll(/\S+/g)].map((m) => ({ text: m[0], start: m.index, end: m.index + m[0].length }));

export default function FixTheMistake() {
  const t = useT();
  const [uz] = useUz();
  const { user } = useApp();
  const [stage, setStage] = useState('intro');
  const [items, setItems] = useState([]);
  const [i, setI] = useState(0);
  const [step, setStep] = useState('find'); // find | fix | done
  const [misses, setMisses] = useState(0);
  const [missed, setMissed] = useState([]); // token indexes tapped wrongly
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [review, setReview] = useState([]);
  const [mineCount, setMineCount] = useState(0);
  const [found, setFound] = useState(null); // which of an own sentence's errors the student tapped
  const seconds = useCountdown(SECONDS, stage === 'play', () => setStage('end'));
  const base = items[i];
  // The error being fixed: the one the student found, else the first (shown after two misses).
  const item = base && found ? { ...base, ...found } : base;

  const span = useMemo(() => (item ? spanOf(item.sentence, item.wrong) : null), [item?.sentence, item?.wrong]);
  const toks = useMemo(() => (item ? tokens(item.sentence) : []), [item?.sentence]);
  const hits = (tk, sp) => sp && tk.start < sp[1] && tk.end > sp[0];
  const inSpan = (tk) => hits(tk, span);
  const errorAt = (tk) => (base?.errors || [base]).find((e) => hits(tk, spanOf(base.sentence, e.wrong)));
  // The sentence's other saved errors, shown after the answer so nothing stays hidden.
  const others = item?.errors ? item.errors.filter((e) => e.wrong !== item.wrong) : [];
  // Own sentences: say how many mistakes there are, or name the kind.
  const findAsk = !base?.mine
    ? t('Tap the wrong word')
    : base.errors.length > 1
      ? t('This sentence has {n} mistakes. Tap any one of them', { n: base.errors.length })
      : t('Find the mistake: {type}', { type: t(typeName(base.type)) });

  async function begin() {
    sfx('start');
    let mine = [];
    if (user) {
      try {
        const rows = await api.writing.mistakes();
        mine = shuffle(ownItems(rows)).slice(0, MINE);
      } catch {
        /* no bank yet: use the common mistakes */
      }
    }
    const common = shuffle(FIXES)
      .slice(0, ITEMS - mine.length)
      .map((f) => ({ ...f, mine: false }));
    setItems(shuffle([...mine, ...common]).map((x) => ({ ...x, choices: shuffle(x.options) })));
    setMineCount(mine.length);
    setFound(null);
    setI(0);
    setStep('find');
    setMisses(0);
    setMissed([]);
    setPicked(null);
    setScore(0);
    setCombo(0);
    setReview([]);
    setStage('play');
  }

  // One answer per tap: a fast double tap (or a tap during the re-render) must not count twice.
  const lock = useRef(false);
  const optionsRef = useRef(null);
  const nextRef = useRef(null);
  const [shake, setShake] = useState(null); // token that was just tapped wrongly

  // Bring the choices, then the Next button, into view on small phones.
  useEffect(() => {
    lock.current = false;
    const el = step === 'fix' ? optionsRef.current : step === 'done' ? nextRef.current : null;
    el?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' });
  }, [step, i]);

  function tapToken(k) {
    if (step !== 'find' || lock.current || missed.includes(k)) return;
    const hit = errorAt(toks[k]);
    if (hit) {
      lock.current = true;
      sfx('pop');
      if (base.mine) setFound({ ...hit, choices: shuffle(hit.options) }); // fix the error they found
      if (misses === 0) setScore((s) => s + 10);
      setStep('fix');
      return;
    }
    sfx('wrong');
    const m = misses + 1;
    setMisses(m);
    setMissed((x) => [...x, k]);
    setShake(k);
    if (m >= 2) {
      lock.current = true;
      setStep('fix'); // show where it is after two misses
    }
  }

  function choose(option) {
    if (step !== 'fix' || lock.current) return;
    lock.current = true;
    const ok = option === item.options[0];
    const perfect = ok && misses === 0;
    const newCombo = ok ? combo + 1 : 0;
    sfx(ok ? 'correct' : 'wrong');
    if (ok) setScore((s) => s + comboPoints(10, newCombo));
    if (ok && newCombo % 3 === 0) sfx('combo');
    setCombo(newCombo);
    setPicked(option);
    setStep('done');
    setReview((r) => [
      ...r,
      {
        ok: perfect,
        title: `${item.mine ? '📒 ' : ''}${showFix(item.sentence, item.wrong, item.options[0])}`,
        detail: item.explain,
        detail_uz: item.uz,
      },
    ]);
    // Your own mistake, found and fixed at once: it leaves the "to review" list.
    if (perfect && item.mine) api.writing.setMastered(item.id, true).catch(() => {});
  }

  function next() {
    if (step !== 'done') return;
    if (i + 1 >= items.length) {
      setStage('end');
      return;
    }
    setI((n) => n + 1);
    setFound(null);
    setStep('find');
    setMisses(0);
    setMissed([]);
    setShake(null);
    setPicked(null);
  }

  if (stage === 'intro')
    return (
      <GameIntro
        emoji="🔧"
        title="Fix the Mistake"
        skill="Grammar and accuracy"
        color={COLOR}
        onStart={begin}
        demo={<FixDemo />}
        rules={[
          'Tap the wrong word. Our sentences have one mistake; yours (📒) may have more, and any of them counts.',
          'Your own mistakes from your writing checks come first (📒). Fix one perfectly and it is marked as learned.',
          '8 sentences. Find it on the first tap for extra points!',
        ]}
      >
        {!user && <p className="muted small">{t('Log in to practise your own mistakes too.')}</p>}
      </GameIntro>
    );

  if (stage === 'end')
    return (
      <GameEnd
        game={GAME}
        score={score}
        stars={starsFor(score, ITEMS * 22)}
        title={mineCount ? t('Fix the Mistake — {n} of your own mistakes', { n: mineCount }) : t('Fix the Mistake')}
        review={review}
        onAgain={begin}
        color={COLOR}
      />
    );

  return (
    <div className="wg-page" style={{ '--gc': COLOR }}>
      <Hud score={score} combo={combo} seconds={seconds} totalSeconds={SECONDS} step={i} steps={items.length} color={COLOR} />
      {item.mine && <span className="wg-mine wg-mine--center">📒 {t('Your mistake')}</span>}
      <p className="wg-ask fx-ask" aria-live="polite">
        <b className="fx-ask__n">{step === 'find' ? 1 : step === 'fix' ? 2 : 3}</b>
        <span>{step === 'find' ? findAsk : step === 'fix' ? t('Choose the correct version') : t('Read why, then press Next')}</span>
      </p>
      <section className="card wg-sentence">
        {toks.map((tk, k) => {
          const show = step !== 'find' && inSpan(tk);
          const miss = missed.includes(k);
          return (
            <button
              key={k}
              type="button"
              className={`wg-token ${show ? 'is-wrong-word' : ''} ${miss ? 'is-missed' : ''} ${shake === k ? 'is-shake' : ''}`}
              onClick={() => tapToken(k)}
              onAnimationEnd={() => setShake(null)}
              disabled={step !== 'find' || miss}
            >
              {tk.text}
            </button>
          );
        })}
      </section>
      {step === 'find' && misses === 1 && <p className="fx-hint">🙂 {t('Not this word. Try once more!')}</p>}
      {step === 'fix' && misses >= 2 && <p className="fx-hint">👆 {t('Here is the mistake (in red). Now choose the fix.')}</p>}

      {step !== 'find' && (
        <div className="wg-options" ref={optionsRef}>
          {item.choices.map((o) => {
            const state = step === 'done' ? (o === item.options[0] ? 'is-right' : o === picked ? 'is-wrong' : 'is-dim') : '';
            return (
              <button key={o} type="button" className={`wg-option ${state}`} onClick={() => choose(o)} disabled={step === 'done'}>
                {item.sentence.slice(0, span[0])}
                <strong>{o}</strong>
                {item.sentence.slice(span[1])}
              </button>
            );
          })}
        </div>
      )}

      {step === 'done' && (
        <>
          {item.explain && <p className="wg-feedback card">💡 {(uz && item.uz) || item.explain}</p>}
          {others.length > 0 && (
            <p className="wg-feedback card">
              📒 {t('Also in this sentence:')} {others.map((e) => `${e.wrong} → ${e.options[0]}`).join(' · ')}
            </p>
          )}
          <button type="button" ref={nextRef} className="btn btn--big wg-next" onClick={next} style={{ background: COLOR }}>
            {i + 1 >= items.length ? t('See results') : t('Next')} →
          </button>
        </>
      )}
    </div>
  );
}
