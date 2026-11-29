// Fix the Mistake (plan 7 #3): find the wrong word, then choose the fix.
// Your own mistakes from the Mistake Bank come first, then common mistakes of Uzbek learners.
// A sentence of your own can have several mistakes: you find and fix them all, one by one.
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
import { ownItems, spanOf, showFix, withFixes } from './ownMistakes.js';
import FixDemo from './FixDemo.jsx';
import { GameEnd, GameIntro, Hud, comboPoints, starsFor } from './GameFrame.jsx';

const GAME = 'w-fix';
const ITEMS = 8;
const MINE = 4; // at most this many sentences from the student's own mistakes
const SECONDS = 150;
const EXTRA_SECONDS = 20; // more time for each extra mistake in a sentence
const COLOR = '#ea580c';

const tokens = (s) => [...s.matchAll(/\S+/g)].map((m) => ({ text: m[0], start: m.index, end: m.index + m[0].length }));
const hits = (tk, sp) => sp && sp[0] >= 0 && tk.start < sp[1] && tk.end > sp[0];

/** Every item gets a list of errors (our sentences have one), each with its answer buttons shuffled. */
const prepare = (x) => {
  const errors = (x.errors || [x]).map((e) => ({ ...e, choices: shuffle(e.options) }));
  return { sentence: x.sentence, mine: !!x.mine, errors };
};

export default function FixTheMistake() {
  const t = useT();
  const [uz] = useUz();
  const { user } = useApp();
  const [stage, setStage] = useState('intro');
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(SECONDS);
  const [maxScore, setMaxScore] = useState(ITEMS * 22);
  const [i, setI] = useState(0);
  // find → fix → (answered → find …) → done
  const [step, setStep] = useState('find');
  const [cur, setCur] = useState(null); // the error being fixed now
  const [fixed, setFixed] = useState([]); // errors of this sentence already answered: { e, picked, ok }
  const [misses, setMisses] = useState(0);
  const [missed, setMissed] = useState([]); // token indexes tapped wrongly (for the current search)
  const [shake, setShake] = useState(null);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [review, setReview] = useState([]);
  const [mineCount, setMineCount] = useState(0);
  const seconds = useCountdown(total, stage === 'play', () => setStage('end'));

  const item = items[i];
  const errors = item?.errors || [];
  const remaining = errors.filter((e) => !fixed.some((f) => f.e === e));
  const many = errors.length > 1;
  const toks = useMemo(() => (item ? tokens(item.sentence) : []), [item]);
  const spanFor = (e) => spanOf(item.sentence, e.wrong);
  const curSpan = cur ? spanFor(cur) : null;
  // What the student has fixed so far, written into the sentence (always the correct version).
  const fixes = fixed.map((f) => {
    const [start, end] = spanFor(f.e);
    return { start, end, text: f.e.options[0], ok: f.ok };
  });

  // One answer per tap: a fast double tap (or a tap during the re-render) must not count twice.
  const lock = useRef(false);
  const optionsRef = useRef(null);
  const nextRef = useRef(null);

  // Bring the choices, then the Next button, into view on small phones.
  useEffect(() => {
    lock.current = false;
    const el = step === 'fix' ? optionsRef.current : step === 'answered' || step === 'done' ? nextRef.current : null;
    el?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' });
  }, [step, i]);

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
    } else if (import.meta.env.DEV) {
      // Local testing only (never in the live build): fake Mistake Bank rows from localStorage.
      try {
        mine = shuffle(ownItems(JSON.parse(localStorage.getItem('zp_dev_mistakes') || '[]'))).slice(0, MINE);
      } catch {
        /* ignore */
      }
    }
    const common = shuffle(FIXES).slice(0, ITEMS - mine.length);
    const list = shuffle([...mine, ...common]).map(prepare);
    const count = list.reduce((n, x) => n + x.errors.length, 0);
    setItems(list);
    setTotal(SECONDS + (count - list.length) * EXTRA_SECONDS);
    setMaxScore(count * 22);
    setMineCount(mine.length);
    resetSentence();
    setI(0);
    setScore(0);
    setCombo(0);
    setReview([]);
    setStage('play');
  }

  function resetSentence() {
    setStep('find');
    setCur(null);
    setFixed([]);
    resetSearch();
  }

  function resetSearch() {
    setMisses(0);
    setMissed([]);
    setShake(null);
  }

  function tapToken(k) {
    if (step !== 'find' || lock.current || missed.includes(k)) return;
    const hit = remaining.find((e) => hits(toks[k], spanFor(e)));
    if (hit) {
      lock.current = true;
      sfx('pop');
      if (misses === 0) setScore((s) => s + 10);
      setCur(hit);
      setStep('fix');
      return;
    }
    sfx('wrong');
    const m = misses + 1;
    setMisses(m);
    setMissed((x) => [...x, k]);
    setShake(k);
    if (m >= 2) {
      // Show where it is after two misses.
      lock.current = true;
      setCur(remaining[0]);
      setStep('fix');
    }
  }

  function choose(option) {
    if (step !== 'fix' || lock.current || !cur) return;
    lock.current = true;
    const ok = option === cur.options[0];
    const perfect = ok && misses === 0;
    const newCombo = ok ? combo + 1 : 0;
    sfx(ok ? 'correct' : 'wrong');
    if (ok) setScore((s) => s + comboPoints(10, newCombo));
    if (ok && newCombo % 3 === 0) sfx('combo');
    setCombo(newCombo);
    setFixed((f) => [...f, { e: cur, picked: option, ok }]);
    setStep(remaining.length > 1 ? 'answered' : 'done');
    setReview((r) => [
      ...r,
      {
        ok: perfect,
        title: `${item.mine ? '📒 ' : ''}${showFix(item.sentence, cur.wrong, cur.options[0])}`,
        detail: cur.explain,
        detail_uz: cur.uz,
      },
    ]);
    // Your own mistake, found and fixed at once: it leaves the "to review" list.
    if (perfect && item.mine && cur.id) api.writing.setMastered(cur.id, true).catch(() => {});
  }

  /** After one mistake of a sentence: look for the next one. */
  function findNext() {
    if (step !== 'answered') return;
    setCur(null);
    resetSearch();
    setStep('find');
  }

  function next() {
    if (step !== 'done') return;
    if (i + 1 >= items.length) {
      setStage('end');
      return;
    }
    setI((n) => n + 1);
    resetSentence();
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
          'Tap the wrong word, then choose the fix. Your own sentences (📒) can have several mistakes: find them all, one by one.',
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
        stars={starsFor(score, maxScore)}
        title={mineCount ? t('Fix the Mistake — {n} of your own mistakes', { n: mineCount }) : t('Fix the Mistake')}
        review={review}
        onAgain={begin}
        color={COLOR}
      />
    );

  const last = fixed[fixed.length - 1]; // the answer just given (answered / done)
  const shown = step === 'fix' ? cur : last?.e; // the error whose choices are on screen
  const shownSpan = shown ? spanFor(shown) : null;
  // Other fixes (not the one on screen) are written into the answer buttons.
  const otherFixes = fixes.filter((f) => !shownSpan || f.start !== shownSpan[0]);

  const ask =
    step === 'find'
      ? many
        ? t('This sentence has {n} mistakes. Find them one by one ({a} of {n})', { n: errors.length, a: fixed.length + 1 })
        : item.mine
          ? t('Find the mistake: {type}', { type: t(typeName(errors[0].type)) })
          : t('Tap the wrong word')
      : step === 'fix'
        ? t('Choose the correct version')
        : step === 'answered'
          ? t('{n} more to find in this sentence', { n: remaining.length })
          : t('Read why, then press Next');

  // The sentence: fixed mistakes become one green chip with the correction, the rest stay tappable words.
  const words = [];
  for (let k = 0; k < toks.length; k++) {
    const tk = toks[k];
    const fix = fixes.find((f) => hits(tk, [f.start, f.end]));
    if (fix) {
      // Join every word this fix touches into one chip (keeps punctuation around it).
      let endK = k;
      while (endK + 1 < toks.length && hits(toks[endK + 1], [fix.start, fix.end])) endK++;
      const text = item.sentence.slice(tk.start, fix.start) + fix.text + item.sentence.slice(fix.end, toks[endK].end);
      words.push(
        <span key={k} className={`wg-token is-fixed ${fix.ok ? '' : 'is-fixed-late'}`}>
          {text}
        </span>,
      );
      k = endK;
      continue;
    }
    const red = step === 'fix' && hits(tk, curSpan);
    const miss = missed.includes(k);
    words.push(
      <button
        key={k}
        type="button"
        className={`wg-token ${red ? 'is-wrong-word' : ''} ${miss ? 'is-missed' : ''} ${shake === k ? 'is-shake' : ''}`}
        onClick={() => tapToken(k)}
        onAnimationEnd={() => setShake(null)}
        disabled={step !== 'find' || miss}
      >
        {tk.text}
      </button>,
    );
  }

  return (
    <div className="wg-page" style={{ '--gc': COLOR }}>
      <Hud score={score} combo={combo} seconds={seconds} totalSeconds={total} step={i} steps={items.length} color={COLOR} />
      {item.mine && <span className="wg-mine wg-mine--center">📒 {t('Your mistake')}</span>}
      <p className="wg-ask fx-ask" aria-live="polite">
        <b className="fx-ask__n">{step === 'find' ? 1 : step === 'fix' ? 2 : 3}</b>
        <span>{ask}</span>
      </p>
      {many && (
        <div className="fx-dots" aria-label={t('{a} of {b}', { a: fixed.length, b: errors.length })}>
          {errors.map((e, n) => (
            <span key={n} className={n < fixed.length ? (fixed[n].ok ? 'is-ok' : 'is-late') : n === fixed.length && step !== 'done' ? 'is-now' : ''} />
          ))}
        </div>
      )}
      <section className="card wg-sentence">{words}</section>
      {step === 'find' && misses === 1 && <p className="fx-hint">🙂 {t('Not this word. Try once more!')}</p>}
      {step === 'fix' && misses >= 2 && <p className="fx-hint">👆 {t('Here is the mistake (in red). Now choose the fix.')}</p>}

      {shown && step !== 'find' && (
        <div className="wg-options" ref={optionsRef}>
          {shown.choices.map((o) => {
            const state = step !== 'fix' ? (o === shown.options[0] ? 'is-right' : o === last?.picked ? 'is-wrong' : 'is-dim') : '';
            return (
              <button key={o} type="button" className={`wg-option ${state}`} onClick={() => choose(o)} disabled={step !== 'fix'}>
                {withFixes(item.sentence, 0, shownSpan[0], otherFixes)}
                <strong>{o}</strong>
                {withFixes(item.sentence, shownSpan[1], item.sentence.length, otherFixes)}
              </button>
            );
          })}
        </div>
      )}

      {(step === 'answered' || step === 'done') && (
        <>
          {shown?.explain && <p className="wg-feedback card">💡 {(uz && shown.uz) || shown.explain}</p>}
          {step === 'answered' ? (
            <button type="button" ref={nextRef} className="btn btn--big wg-next" onClick={findNext} style={{ background: COLOR }}>
              🔍 {t('Find the next mistake')} →
            </button>
          ) : (
            <button type="button" ref={nextRef} className="btn btn--big wg-next" onClick={next} style={{ background: COLOR }}>
              {i + 1 >= items.length ? t('See results') : t('Next')} →
            </button>
          )}
        </>
      )}
    </div>
  );
}
