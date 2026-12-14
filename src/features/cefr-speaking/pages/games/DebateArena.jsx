// Debate arena, new look (classic game "debate"): a real Part 3 statement (speaking/data/part3.js).
// Round 1: sort the arguments into For / Against. Round 2: a coin decides your side. Round 3: 30 s to prepare,
// 60 s to defend it; linking phrases light up as you use them. Score as before: 50 per card sorted right,
// 100 per linking phrase, + words. Rules: lib/classics.js. Answer box: ui/SpokenAnswer.jsx.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useT } from '../../../../i18n/index.js';
import { primeSpeech, speak, stopSpeaking, unlockAudio } from '../../../../shared/lib/speech.js';
import { sfx } from '../../../../shared/lib/sound.js';
import { pick } from '../../../../shared/lib/steps.js';
import { PART3 } from '../../../speaking/data/part3.js';
import { phrasesUsed } from '../../../speaking/lib/metrics.js';
import { DEBATE, debateCards, debateScore } from '../../lib/classics.js';
import { useSpokenAnswer } from '../../lib/useSpokenAnswer.js';
import { ZS_PATHS } from '../../routes.js';
import ClassicEnd from '../../ui/ClassicEnd.jsx';
import SpokenAnswer from '../../ui/SpokenAnswer.jsx';
import ZIcon from '../../ui/Icon.jsx';
import '../../ui/classic.css';
import '../../ui/spoken.css';

export default function DebateArena() {
  const t = useT();
  const a = useSpokenAnswer();
  const [round, setRound] = useState(0);
  const topic = useMemo(() => pick(PART3), [round]);
  const cards = useMemo(() => debateCards(topic), [topic]);
  const [phase, setPhase] = useState('sort'); // sort | coin | prep | talk | end
  const [answers, setAnswers] = useState({});
  const [side, setSide] = useState(null);
  const [flipping, setFlipping] = useState(false);
  const [left, setLeft] = useState(DEBATE.prep);
  const [speech, setSpeech] = useState('');
  const done = useRef(false);
  const sorted = Object.keys(answers).length;
  const correct = cards.filter((c, i) => answers[i] === c.side).length;
  const used = new Set(phrasesUsed(phase === 'talk' ? a.text : speech, DEBATE.linkers));
  const lastUsed = useRef(0);

  useEffect(() => () => stopSpeaking(), []);

  // A new linking phrase: a pop (every 4th a combo).
  useEffect(() => {
    if (phase === 'talk' && used.size > lastUsed.current) sfx(used.size % 4 === 0 ? 'combo' : 'pop');
    lastUsed.current = used.size;
  }, [used.size, phase]);

  // Prepare 30 s, then talk 60 s.
  useEffect(() => {
    if (phase !== 'prep' && phase !== 'talk') return undefined;
    const total = phase === 'prep' ? DEBATE.prep : DEBATE.seconds;
    const started = Date.now();
    const timer = setInterval(() => {
      const el = phase === 'prep' ? (Date.now() - started) / 1000 : a.elapsed();
      const rest = total - el;
      if (rest <= 0) {
        clearInterval(timer);
        setLeft(0);
        if (phase === 'prep') talk();
        else finish();
      } else setLeft(rest);
    }, 200);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  function sortCard(i, s) {
    if (answers[i]) return;
    const next = { ...answers, [i]: s };
    sfx(cards[i].side === s ? 'correct' : 'wrong');
    if (Object.keys(next).length === cards.length) setTimeout(() => sfx('star'), 350);
    setAnswers(next);
  }

  function flip() {
    primeSpeech();
    unlockAudio();
    setFlipping(true);
    for (let ms = 0; ms < 1500; ms += 160) setTimeout(() => sfx('flip'), ms);
    setTimeout(() => {
      sfx('coin');
      setSide(Math.random() < 0.5 ? 'for' : 'against');
      setFlipping(false);
    }, 1600);
  }

  function prep() {
    setLeft(DEBATE.prep);
    setPhase('prep');
  }

  function talk() {
    done.current = false;
    sfx('start');
    setLeft(DEBATE.seconds);
    setPhase('talk');
    a.listenAfter(speak(`${topic.statement} Argue ${side}.`));
  }

  function finish() {
    if (done.current) return;
    done.current = true;
    stopSpeaking();
    setSpeech(a.stop());
    setPhase('end');
  }

  if (phase === 'end') {
    const r = debateScore(correct, speech);
    return (
      <div className="zs-page zs-cl">
        <ClassicEnd
          game="debate"
          score={r.score}
          stars={r.stars}
          title={t('{n} linking phrases', { n: r.used.length })}
          detail={{ topic: topic.id, side, sorted: correct, linkers: r.used.length }}
          againLabel={t('New debate')}
          onAgain={() => {
            setRound((x) => x + 1);
            setAnswers({});
            setSide(null);
            setSpeech('');
            setPhase('sort');
          }}
        >
          <div className="zs-da__linkers">
            {DEBATE.linkers.map((l) => (
              <span key={l} className={used.has(l) ? 'is-on' : ''}>
                {l}
              </span>
            ))}
          </div>
          <p className="zs-soft">
            {t('Sorting: {a} of {b} right.', { a: correct, b: cards.length })}{' '}
            {!speech
              ? t('We did not get the words of your speech, so the linking phrases could not be counted.')
              : r.used.length >= 4
                ? t('Persuasive and well organised!')
                : t('Organise your ideas with: firstly, moreover, however, to sum up.')}
          </p>
          {speech && <p className="zs-sb__story">“{speech}”</p>}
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
        <span className="zs-cl__count">
          {phase === 'sort' ? t('Round 1 · Sort the arguments') : phase === 'coin' ? t('Round 2 · The coin decides') : t('Round 3 · The arena')}
        </span>
        {(phase === 'prep' || phase === 'talk') && <span className={`zs-pd__clock ${left <= 10 ? 'is-low' : ''}`}>{Math.ceil(left)}s</span>}
      </div>
      <p className="zs-da__statement">“{topic.statement}”</p>

      {phase === 'sort' && (
        <>
          <div className="zs-da__bins" aria-hidden="true">
            <div className="zs-da__bin is-for">
              <b>{t('For')}</b>
              <span>{cards.filter((c, i) => answers[i] === 'for').length}</span>
            </div>
            <div className="zs-da__bin is-against">
              <b>{t('Against')}</b>
              <span>{cards.filter((c, i) => answers[i] === 'against').length}</span>
            </div>
          </div>
          <div className="zs-da__cards">
            {cards.map((c, i) => {
              const ans = answers[i];
              return (
                <div key={c.t} className={`zs-card zs-da__card ${ans ? (ans === c.side ? 'is-right' : 'is-wrong') : ''} ${ans ? `went-${ans}` : ''}`}>
                  <p>{c.t}</p>
                  {ans ? (
                    <span className="zs-da__mark">{ans === c.side ? `✓ ${t(ans === 'for' ? 'For' : 'Against')}` : c.side === 'for' ? t('✗ It is FOR') : t('✗ It is AGAINST')}</span>
                  ) : (
                    <div className="zs-da__btns">
                      <button type="button" className="zs-da__for" onClick={() => sortCard(i, 'for')}>
                        {t('For')}
                      </button>
                      <button type="button" className="zs-da__against" onClick={() => sortCard(i, 'against')}>
                        {t('Against')}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          {sorted === cards.length && (
            <div className="zs-da__next">
              <b>{t('{a} of {b} right', { a: correct, b: cards.length })}</b>
              <button type="button" className="zs-btn zs-btn--primary" onClick={() => setPhase('coin')}>
                {t('Round 2: the coin')} →
              </button>
            </div>
          )}
          <button type="button" className="zs-sb__other" onClick={() => setRound((x) => x + 1)}>
            {t('Another statement')}
          </button>
        </>
      )}

      {phase === 'coin' && (
        <section className="zs-card zs-da__coinstage">
          <div className={`zs-da__coin ${flipping ? 'is-flipping' : ''} ${side ? `is-${side}` : ''}`} aria-hidden="true">
            <span className="zs-da__face is-front">{side ? (side === 'for' ? t('FOR') : t('AGAINST')) : '?'}</span>
          </div>
          {side ? (
            <>
              <h2>{side === 'for' ? t('You argue FOR!') : t('You argue AGAINST!')}</h2>
              <p className="zs-soft">{t('30 seconds to prepare, 1 minute to convince the examiner.')}</p>
              <button type="button" className="zs-btn zs-btn--primary" onClick={prep}>
                {t('Enter the arena')}
              </button>
            </>
          ) : (
            <button type="button" className="zs-btn zs-btn--primary" onClick={flip} disabled={flipping}>
              {flipping ? t('Flipping…') : t('Flip the coin')}
            </button>
          )}
          <label className="zs-cl__typeswitch">
            <input type="checkbox" checked={a.typing} onChange={(e) => a.setTyping(e.target.checked)} disabled={!a.canListen} /> {t('Type my speech instead of speaking')}
          </label>
        </section>
      )}

      {(phase === 'prep' || phase === 'talk') && (
        <div className="zs-sb__layout">
          <div className="zs-sb__left">
            <section className={`zs-card zs-da__side is-${side}`}>
              <span className="zs-label">{side === 'for' ? t('Your side: FOR') : t('Your side: AGAINST')}</span>
              <ol>
                {(side === 'for' ? topic.for : topic.against).map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ol>
            </section>
            <div className="zs-da__linkers">
              {DEBATE.linkers.map((l) => (
                <span key={l} className={used.has(l) ? 'is-on' : ''}>
                  {l}
                </span>
              ))}
            </div>
          </div>
          <section className="zs-card zs-sb__right" aria-live="polite">
            {phase === 'prep' ? (
              <>
                <h2 className="zs-da__h">{t('Prepare your speech')}</h2>
                <p className="zs-soft">{t('Pick 2 arguments, a linking word for each, and an example. Then: “To sum up…”.')}</p>
                <button type="button" className="zs-btn zs-btn--primary zs-btn--block" onClick={talk}>
                  <ZIcon name="mic" size={16} />
                  {t('Start talking now')}
                </button>
              </>
            ) : (
              <>
                <h2 className="zs-da__h">{t('Convince the examiner')}</h2>
                <div className="zs-sb__counter">
                  <strong>{used.size}</strong>
                  <span>{t('linking phrases')}</span>
                </div>
                <SpokenAnswer answer={a} onSubmit={finish} label={t('Rest my case')} placeholder={t('Firstly, … Moreover, … To sum up, …')} />
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
