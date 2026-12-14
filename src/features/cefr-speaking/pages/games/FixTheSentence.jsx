// Fix the sentence, new look (classic game "fix"): hear and see a sentence with one mistake, then say (or type)
// it correctly. 10 sentences: up to 4 from the student's own AI-marked mistakes, the rest common B1–B2 ones
// (games/data/fixBank.js). 2 tries; a hint or a 2nd try gives 15 instead of 25. After each one the repair is
// shown word by word: the wrong word struck out, the right one put in. Rules: lib/classics.js.
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../../../app/state.jsx';
import { useT } from '../../../../i18n/index.js';
import { primeSpeech, speak, stopSpeaking, unlockAudio } from '../../../../shared/lib/speech.js';
import { sfx } from '../../../../shared/lib/sound.js';
import { collectMistakes } from '../../../progress/lib/mistakes.js';
import { fixedRight } from '../../../games/lib/checks.js';
import { FIX, fixDiff, fixRound, fixStars } from '../../lib/classics.js';
import { useSpokenAnswer } from '../../lib/useSpokenAnswer.js';
import { ZS_PATHS } from '../../routes.js';
import ClassicEnd from '../../ui/ClassicEnd.jsx';
import SpokenAnswer from '../../ui/SpokenAnswer.jsx';
import ZIcon from '../../ui/Icon.jsx';
import '../../ui/classic.css';
import '../../ui/spoken.css';

export default function FixTheSentence() {
  const t = useT();
  const { attempts = [] } = useApp();
  const a = useSpokenAnswer();
  const [items, setItems] = useState(null);
  const [i, setI] = useState(0);
  const [state, setState] = useState(''); // '' | wrong | right | out
  const [tries, setTries] = useState(0);
  const [hint, setHint] = useState(false);
  const [heard, setHeard] = useState('');
  const [points, setPoints] = useState(0);
  const [fixed, setFixed] = useState(0);
  const [streak, setStreak] = useState(0);
  const [log, setLog] = useState([]);
  const own = useMemo(() => collectMistakes(attempts || []), [attempts]);
  const x = items?.[i];
  const done = state === 'right' || state === 'out';

  useEffect(() => () => stopSpeaking(), []);

  // A new sentence: read it out, then listen.
  useEffect(() => {
    if (x) a.listenAfter(speak(x.wrong));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [x]);

  function start() {
    primeSpeech();
    unlockAudio();
    sfx('start');
    setItems(fixRound(own));
    setI(0);
    setPoints(0);
    setFixed(0);
    setStreak(0);
    setLog([]);
    reset();
  }

  function reset() {
    setState('');
    setTries(0);
    setHint(false);
    setHeard('');
  }

  function check() {
    const said = a.stop().trim();
    if (!said) {
      setState(tries ? 'wrong' : '');
      a.listen();
      return;
    }
    setHeard(said);
    if (fixedRight([said], x.wrong, x.right)) {
      const p = hint || tries > 0 ? FIX.helped : FIX.points;
      setPoints((n) => n + p);
      setFixed((n) => n + 1);
      setStreak((n) => n + 1);
      setLog((l) => [...l, { ...x, ok: true, p }]);
      setState('right');
      sfx('correct');
    } else if (tries >= 1) {
      setStreak(0);
      setLog((l) => [...l, { ...x, ok: false, p: 0 }]);
      setState('out');
      sfx('wrong');
    } else {
      setState('wrong');
      sfx('wrong');
      a.listen();
    }
    setTries((n) => n + 1);
  }

  function next() {
    stopSpeaking();
    a.stop();
    reset();
    setI((n) => n + 1);
  }

  // ---- Start ----
  if (!items) {
    const mine = Math.min(FIX.own, own.length);
    return (
      <div className="zs-page zs-cl">
        <div className="zs-cl__top">
          <Link to={ZS_PATHS.games} className="zs-btn zs-btn--secondary">
            {t('Leave')}
          </Link>
        </div>
        <section className="zs-card zs-sh__start zs-fx__start">
          <span className="zs-label">{t('Classic · Grammar')}</span>
          <h1 className="zs-sb__title">{t('Fix the sentence')}</h1>
          <p className="zs-soft">{t('Each sentence has one mistake. Say it correctly. 10 sentences, 25 points each; a hint or a second try gives 15.')}</p>
          <p className="zs-fx__own">
            🔧 {mine ? t('{n} of the sentences come from your own answers, so you fix the mistakes you really make.', { n: mine }) : t('Answer some practice questions, and your own mistakes will appear here too.')}
          </p>
          <label className="zs-cl__typeswitch">
            <input type="checkbox" checked={a.typing} onChange={(e) => a.setTyping(e.target.checked)} disabled={!a.canListen} /> {t('Type my answers instead of speaking')}
          </label>
          <button type="button" className="zs-btn zs-btn--primary" onClick={start}>
            {t('Start fixing')}
          </button>
        </section>
      </div>
    );
  }

  // ---- The end ----
  if (!x) {
    return (
      <div className="zs-page zs-cl">
        <ClassicEnd game="fix" score={points} stars={fixStars(fixed)} title={t('{a} of {b} fixed', { a: fixed, b: items.length })} detail={{ right: fixed, total: items.length }} onAgain={start}>
          <div className="zs-sh__takes">
            {log.map((r) => (
              <div key={r.id} className="zs-sh__row">
                <b className={r.ok ? 'is-good' : 'is-low'}>{r.ok ? `+${r.p}` : '✗'}</b>
                <span>
                  <del>{r.wrong}</del> → {r.right}
                </span>
              </div>
            ))}
          </div>
        </ClassicEnd>
      </div>
    );
  }

  // ---- A sentence ----
  const diff = done ? fixDiff(x.wrong, x.right) : null;
  return (
    <div className="zs-page zs-cl">
      <div className="zs-cl__top">
        <Link to={ZS_PATHS.games} className="zs-btn zs-btn--secondary">
          {t('Leave')}
        </Link>
        <span className="zs-cl__count">{t('Sentence {a} of {b}', { a: i + 1, b: items.length })}</span>
        <span className="zs-rf__score">
          <b>{points}</b> {t('points')}
        </span>
        {streak >= 2 && <span className="zs-rf__streak">🔧 {t('{n} in a row', { n: streak })}</span>}
      </div>
      <div className="zs-sh__dots" aria-hidden="true">
        {items.map((s, n) => (
          <span key={s.id} className={n < i ? 'is-done' : n === i ? 'is-now' : ''} />
        ))}
      </div>

      <section className={`zs-card zs-fx__bench is-${state || 'open'}`}>
        <div className="zs-fx__head">
          <span className="zs-label">{x.own ? `⭐ ${t('From your answers')}` : t('Find the mistake')}</span>
          <button type="button" className="zs-sh__ctl" onClick={() => a.listenAfter(speak(x.wrong))} aria-label={t('Hear it again')}>
            <ZIcon name="speaker" size={16} /> {t('Hear it again')}
          </button>
        </div>

        {!done ? (
          <p className="zs-fx__sentence is-broken">{x.wrong}</p>
        ) : (
          <div className="zs-fx__repair" aria-live="polite">
            <p className="zs-fx__sentence is-old">
              {diff.wrong.map((w, n) => (
                <span key={n} className={w.mark ? 'is-out' : ''}>
                  {w.w}{' '}
                </span>
              ))}
            </p>
            <span className="zs-fx__arrow" aria-hidden="true">
              ↓
            </span>
            <p className="zs-fx__sentence is-new">
              {diff.right.map((w, n) => (
                <span key={n} className={w.mark ? 'is-in' : ''} style={{ animationDelay: `${n * 0.04}s` }}>
                  {w.w}{' '}
                </span>
              ))}
              <button type="button" className="zs-fx__play" onClick={() => speak(x.right)} aria-label={t('Listen')}>
                <ZIcon name="speaker" size={16} />
              </button>
            </p>
          </div>
        )}

        {(hint || done) && x.why && <p className="zs-fx__why">💡 {x.why}</p>}
        {state === 'wrong' && (
          <p className="zs-fx__verdict is-wrong">
            {t('Not yet. We heard:')} “{heard.replace(/[.!?]+$/, '')}”. {t('One more try!')}
          </p>
        )}
        {state === 'right' && <p className="zs-fx__verdict is-right">✓ {t('Fixed! +{n}', { n: log[log.length - 1]?.p ?? FIX.points })}</p>}
        {state === 'out' && <p className="zs-fx__verdict is-wrong">{t('Here is the correct sentence. Say it once out loud.')}</p>}

        {!done ? (
          <>
            <SpokenAnswer answer={a} onSubmit={check} label={t('Check')} placeholder={t('Type the correct sentence…')} />
            {!hint && (
              <button type="button" className="zs-fx__hint" onClick={() => setHint(true)}>
                💡 {t('Hint (25 → 15 points)')}
              </button>
            )}
          </>
        ) : (
          <button type="button" className="zs-btn zs-btn--primary zs-btn--block" onClick={next}>
            {i + 1 < items.length ? t('Next sentence') : t('Finish')}
          </button>
        )}
      </section>
    </div>
  );
}
