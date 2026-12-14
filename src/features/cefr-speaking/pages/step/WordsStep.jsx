// A "Learn words" step (spec 4.2, card UI from S14b): 6 words, one card at a time — hear, see,
// say — then a quick 6-question quiz. Pass: 5 of 6 in the quiz and every word said.
// A retry (spec 4.4) has hints on: each quiz question shows the word's first letter.
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useT } from '../../../../i18n/index.js';
import { WORD_SETS } from '../../data/stepContent.js';
import { stairBlockWords } from '../../data/wordBank.js';
import { markWord } from '../../lib/store.js';
import { changeRun, finishStep, startRun, useRun } from '../../lib/run.js';
import { buildQuiz } from '../../lib/quiz.js';
import { ZS_PATHS } from '../../routes.js';
import WordCard from '../../ui/WordCard.jsx';
import ZIcon from '../../ui/Icon.jsx';

function Segments({ count, at }) {
  return (
    <div className="zs-wsegs" aria-hidden="true" style={{ gridTemplateColumns: `repeat(${count}, 1fr)` }}>
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className={i < at ? 'is-done' : i === at ? 'is-now' : ''} />
      ))}
    </div>
  );
}

export default function WordsStep({ step }) {
  const t = useT();
  const navigate = useNavigate();
  const words = WORD_SETS[step.n] || [];
  const run = useRun(step.id);
  const [i, setI] = useState(0); // 0..5 = cards, 6.. = quiz
  const [picked, setPicked] = useState(null);
  const quiz = useMemo(() => buildQuiz(words, step.tries + 1), [words, step.tries]);
  const retry = step.state === 'now' && step.tries > 0;

  const [ready, setReady] = useState(false);

  // A fresh run starts each time the step opens (no intro screen for words: the card is the intro).
  useEffect(() => {
    startRun(step.id, retry ? 'practice' : 'exam', step.tries);
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step.id]);
  if (!ready || !run || !words.length) return null;

  const inQuiz = i >= words.length;
  const q = inQuiz ? quiz[i - words.length] : null;
  const total = words.length;

  function nextCard(known) {
    const w = words[i];
    changeRun(step.id, (r) => ({ ...r, known: { ...r.known, [w.id]: known } }));
    setI(i + 1);
  }

  function answer(option) {
    if (picked) return;
    setPicked(option);
    const right = option === q.answer;
    changeRun(step.id, (r) => ({ ...r, quiz: { ...(r.quiz || {}), [q.id]: right } }));
  }

  function nextQuestion() {
    setPicked(null);
    if (i - total + 1 < quiz.length) {
      setI(i + 1);
      return;
    }
    // Finished: check both rules (spec 4.2).
    const correct = Object.values({ ...(run.quiz || {}) }).filter(Boolean).length;
    const said = words.filter((w) => run.said[w.id]).length;
    const [quizReq, sayReq] = step.requirements;
    const res = finishStep(step, {
      hintsUsed: retry,
      results: [
        { req: quizReq, got: correct, ok: correct >= quizReq.target },
        { req: sayReq, got: Math.round((said / total) * 100), ok: said === total, said, total },
      ],
      extra: { missed: words.filter((w) => !run.said[w.id]).map((w) => w.id), wrong: quiz.filter((x) => run.quiz?.[x.id] === false).map((x) => x.id) },
    });
    // The words go onto the Words shelves too: "I know it" → known, "Still learning" → back tomorrow.
    stairBlockWords(step.block).forEach((bw, k) => words[k] && markWord(bw.id, run.known[words[k].id] ? 'know' : 'still'));
    navigate(`${ZS_PATHS.step(step.id)}/${res.passed ? 'passed' : 'help'}`, { replace: true });
  }

  const saidCount = words.filter((w) => run.said[w.id]).length;

  return (
    <div className="zs-page zs-words-step">
      <div className="zs-words-step__head">
        <Link to={ZS_PATHS.home} className="zs-ibtn zs-words-step__back" aria-label={t('Back to Home')}>
          <ZIcon name="chevron-left" size={18} stroke={2.4} />
        </Link>
        <div className="zs-words-step__title">
          <h1>
            {t('Step {n}', { n: step.n })} · {t(step.title)}
          </h1>
          <p className="zs-muted">{inQuiz ? t('Quick quiz · get {n} of {total} right', { n: step.requirements[0].target, total }) : t('Hear it, read it, then say it in your own sentence.')}</p>
        </div>
        <span className="zs-words-step__count">
          {inQuiz ? t('{n} of {total}', { n: i - total + 1, total: quiz.length }) : t('{n} of {total}', { n: i + 1, total })}
        </span>
      </div>
      <Segments count={inQuiz ? quiz.length : total} at={inQuiz ? i - total : i} />

      {!inQuiz ? (
        <>
          <WordCard key={words[i].id} word={words[i]} onSaid={(w) => changeRun(step.id, (r) => ({ ...r, said: { ...r.said, [w.id]: true } }))} />
          <div className="zs-words-step__btns">
            <button type="button" className="zs-btn zs-btn--secondary" onClick={() => nextCard(false)}>
              {t('Still learning')}
            </button>
            <button type="button" className="zs-btn zs-btn--primary" onClick={() => nextCard(true)}>
              {t('I know it')}
            </button>
          </div>
          <p className="zs-muted zs-words-step__note">
            {t('Said {n} of {total} words.', { n: saidCount, total })} {t('To pass, say every word and get {n} of {total} in the quiz.', { n: step.requirements[0].target, total })}
          </p>
        </>
      ) : (
        <>
          <section className="zs-card zs-quiz" aria-live="polite">
            <span className="zs-label">{t('Which word means:')}</span>
            <p className="zs-quiz__meaning">“{t(q.meaning)}”</p>
            {retry && !picked && <p className="zs-quiz__hint">{t('Hint: it starts with “{l}”.', { l: q.answer[0] })}</p>}
            <div className="zs-quiz__options">
              {q.options.map((o) => {
                const state = !picked ? '' : o === q.answer ? 'is-right' : o === picked ? 'is-wrong' : 'is-dim';
                return (
                  <button key={o} type="button" className={`zs-quiz__opt ${state}`} onClick={() => answer(o)} disabled={!!picked} lang="en">
                    {o}
                    {picked && o === q.answer && <span aria-hidden="true">✓</span>}
                  </button>
                );
              })}
            </div>
            {picked && <p className={`zs-quiz__msg ${picked === q.answer ? 'is-right' : 'is-wrong'}`}>{picked === q.answer ? t('Right!') : t('Not this one. The answer is “{w}”.', { w: q.answer })}</p>}
          </section>
          <div className="zs-words-step__btns">
            <button type="button" className="zs-btn zs-btn--primary" onClick={nextQuestion} disabled={!picked}>
              {i - total + 1 < quiz.length ? t('Next question') : t('See my result')}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
