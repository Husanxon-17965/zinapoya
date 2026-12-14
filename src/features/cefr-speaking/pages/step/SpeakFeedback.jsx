// S07 Feedback under the answer: score ring, your recording, what you said (marked), and the AI
// feedback block right under it. Side panel: this step's questions and the average so far.
// One main button: Next question (or "See my result" after the last one).
import { useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useT } from '../../../../i18n/index.js';
import { useAnswers } from '../../lib/answer.js';
import { aiStepFor, answerMark, stepMarking, wordsUsedIn } from '../../lib/stairAi.js';
import AnswerResult from '../practice/AnswerResult.jsx';
import '../practice/practice.css';
import { SAMPLE_FEEDBACK, blockWords, speakSetFor } from '../../data/stepContent.js';
import { passScore } from '../../lib/levels.js';
import { finishStep, useRun } from '../../lib/run.js';
import { ZS_PATHS } from '../../routes.js';
import FeedbackBlock, { MarkedText } from '../../ui/FeedbackBlock.jsx';
import { ScoreRing, Waveform, mmss } from '../../ui/voice.jsx';
import ZIcon from '../../ui/Icon.jsx';
import { StepBar } from './common.jsx';

/** Play back a recording: { url, levels, duration, n }. Also used by Practice and the mock test. */
export function Player({ answer }) {
  const t = useT();
  const audio = useRef(null);
  const [playing, setPlaying] = useState(false);
  if (!answer.url) {
    return <p className="zs-player zs-player--none zs-muted">{t('No recording for this answer (no microphone).')}</p>;
  }
  return (
    <div className="zs-player">
      <audio ref={audio} src={answer.url} preload="metadata" onEnded={() => setPlaying(false)} onPause={() => setPlaying(false)} onPlay={() => setPlaying(true)} />
      <button
        type="button"
        className="zs-player__play"
        aria-label={playing ? t('Pause your answer') : t('Play your answer')}
        onClick={() => (playing ? audio.current.pause() : audio.current.play())}
      >
        {playing ? <span className="zs-player__pause" aria-hidden="true" /> : <ZIcon name="play" size={15} />}
      </button>
      <Waveform levels={answer.levels} bars={48} small />
      <span className="zs-muted zs-player__time">{mmss(answer.duration)}</span>
      <a className="zs-ibtn" href={answer.url} download={`answer-${answer.n}.webm`} aria-label={t('Download recording')}>
        <ZIcon name="download" size={15} stroke={2.2} />
      </a>
    </div>
  );
}

export default function SpeakFeedback({ step, stair }) {
  const t = useT();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const run = useRun(step.id);
  const set = run ? speakSetFor(step.n, run.variant) : null;
  const [tab, setTab] = useState('said');
  const n = Number(params.get('q')) || 1;
  const ai = useAnswers((run?.answers || []).map((a) => a.key || ''));

  if (!run || !set) return <Navigate to={ZS_PATHS.step(step.id)} replace />;
  const answer = run.answers.find((a) => a.n === n);
  if (!answer) return <Navigate to={ZS_PATHS.step(step.id)} replace />;

  const item = set.items[n - 1];
  const total = set.items.length;
  const last = n === total;
  const pass = passScore(stair.from);
  // Real AI marks when there are any (lib/stairAi.js); the sample scores only without AI.
  const marks = run.answers.map((a, i) => answerMark(ai[i], a.score));
  const marking = stepMarking(marks, run.answers.map((a) => a.score));
  const scores = marking.scores;
  const avg = marking.avg;
  const mark = marks[run.answers.indexOf(answer)];
  const thisAi = ai[run.answers.indexOf(answer)];
  const isSample = mark.kind === 'sample';
  const fb = SAMPLE_FEEDBACK;
  const words = blockWords(step.block);
  const transcripts = ai.map((x) => x?.transcript || '');
  const found = marking.mode === 'ai' ? wordsUsedIn(transcripts, words) : [];
  const waiting = last && marking.pending > 0;
  const practice = run.mode === 'practice';
  const states = set.items.map((_, i) => (run.answers.some((a) => a.n === i + 1) ? 'done' : 'todo'));

  function next() {
    if (!last) {
      navigate(`${ZS_PATHS.step(step.id)}/q/${n + 1}`);
      return;
    }
    // The step is over: check the two rules (spec 4.2). With the AI: the block words really said.
    // Sample mode (no AI): word use is part of the sample, as before.
    if (waiting) return;
    const [avgReq, wordsReq] = step.requirements;
    const wordsUsed = marking.mode === 'ai' ? found.length : avg >= pass ? 2 : 1;
    const res = finishStep(step, {
      hintsUsed: practice,
      results: [
        { req: avgReq, got: avg, ok: avg >= avgReq.target, scores },
        { req: wordsReq, got: wordsUsed, ok: wordsUsed >= wordsReq.target },
      ],
      extra: { shortAnswers: run.answers.filter((a) => a.ratio < 0.25).length, marking: marking.mode, wordsFound: found, unmarked: marking.errors },
    });
    navigate(`${ZS_PATHS.step(step.id)}/${res.passed ? 'passed' : 'help'}`, { replace: true });
  }

  // The answering screen clears the old answer itself when it opens (clearing it here first
  // would make this page bounce to the intro before the move happens).
  function retry() {
    navigate(`${ZS_PATHS.step(step.id)}/q/${n}`, { replace: true });
  }

  return (
    <div className="zs-page zs-feedback">
      <StepBar step={step} states={total > 1 ? states : []} label={t('{n} of {total} answered', { n: run.answers.length, total })} />

      <div className="zs-feedback__layout">
        <div className="zs-feedback__main">
          {isSample ? (
            <>
          <p className="zs-sample">
            {thisAi?.status === 'signed-out' ? (
              <>
                {t('Sample feedback: log in to get real AI marks for your answers. The score, the marked text and the tips below are examples.')}{' '}
                <Link to={`/login?next=${encodeURIComponent(window.location.pathname)}`}>{t('Log in')}</Link>
              </>
            ) : (
              t('Sample feedback: AI marking is switched off on this copy of the site. The score, the marked text and the tips below are examples, not about your own answer.')
            )}
          </p>
          <section className="zs-card zs-fbq">
            <div className="zs-fbq__top">
              <div className="zs-fbq__text">
                <span className="zs-label zs-fbq__label">
                  {total > 1 ? t('Question {n} · {s} seconds', { n, s: item.speak }) : t('{m} minutes', { m: Math.round(item.speak / 60) })}
                </span>
                <h1 className="zs-fbq__q">{item.kind === 'card' ? item.title : item.prompt}</h1>
              </div>
              <ScoreRing score={answer.score} />
            </div>
            <Player answer={answer} />
            <div className="zs-fbq__stats">
              <span>{t('{n} words', { n: fb.stats.words })}</span>
              <span>{t('{n} words a minute', { n: fb.stats.wpm })}</span>
              <span className="is-amber">{t('{n} filler', { n: fb.stats.fillers })}</span>
              <span className="is-coral">{t('{n} grammar fixes', { n: fb.stats.fixes })}</span>
              <span className="is-teal">{t('{n} strong phrases', { n: fb.stats.strong })}</span>
            </div>
            {answer.ratio < 0.25 && <p className="zs-fbq__short">{t('This answer was very short, so it scored low. Try to talk until the timer ends.')}</p>}
          </section>

          <section className="zs-card zs-said">
            <div className="zs-tabs" role="tablist" aria-label={t('Your answer')}>
              <button type="button" role="tab" aria-selected={tab === 'said'} onClick={() => setTab('said')}>
                {t('What you said')}
              </button>
              <button type="button" role="tab" aria-selected={tab === 'better'} onClick={() => setTab('better')}>
                {t('Better version')}
              </button>
            </div>
            <div role="tabpanel">
              {tab === 'said' ? <MarkedText parts={fb.transcript} /> : <p className="zs-marked">{fb.better}</p>}
            </div>
            {tab === 'said' && (
              <div className="zs-marks-legend">
                <span>
                  <i className="is-good" /> {t('Strong phrase')}
                </span>
                <span>
                  <i className="is-wrong" /> {t('Grammar fix')}
                </span>
                <span>
                  <i className="is-filler" /> {t('Filler')}
                </span>
              </div>
            )}
          </section>

          <FeedbackBlock feedback={fb} level={stair.from} goal={stair.to} words={words} question={item.prompt} />
            </>
          ) : (
            <>
              <AnswerResult key={answer.key} answerKey={answer.key} step={aiStepFor(step.n, run.variant, set.part, item, n)} n={n} total={total} level={stair.from} goal={stair.to} startOpen />
              {mark.kind === 'ai' && words.length > 0 && (
                <section className="zs-card zs-fbwords">
                  <span className="zs-label">{t('This block’s new words')}</span>
                  <div className="zs-wordchips">
                    {words.map((w) => {
                      const used = wordsUsedIn([thisAi.transcript], [w]).length > 0;
                      return (
                        <span key={w.id} className={`zs-wordchip ${used ? 'is-used' : ''}`}>
                          {used ? '✓ ' : ''}
                          {w.text}
                        </span>
                      );
                    })}
                  </div>
                  <p className="zs-muted">
                    {t('Use at least {n} of them in this step. So far: {m}.', { n: step.requirements[1]?.target ?? 2, m: found.length })}
                  </p>
                </section>
              )}
            </>
          )}

          <div className="zs-feedback__actions">
            {practice && (
              <button type="button" className="zs-btn zs-btn--secondary" onClick={retry}>
                {t('Try again')}
              </button>
            )}
            <button type="button" className="zs-btn zs-btn--primary" onClick={next} disabled={waiting}>
              {waiting ? t('The AI is still marking…') : last ? t('See my result') : t('Next question')}
              {!waiting && ' →'}
            </button>
          </div>
        </div>

        <aside className="zs-feedback__side">
          <div className="zs-card zs-sofar">
            <span className="zs-muted zs-sofar__step">
              {t('Step {n}', { n: step.n })} · {t(step.title)}
            </span>
            <strong className="zs-sofar__avg">{total > 1 ? t('Average so far: {n}', { n: avg }) : t('Score: {n}', { n: avg })}</strong>
            {total > 1 && (
              <ul className="zs-sofar__list">
                {set.items.map((it, i) => {
                  const a = run.answers.find((x) => x.n === i + 1);
                  return (
                    <li key={i} className={a ? '' : 'is-next'}>
                      <span>{it.prompt}</span>
                      {a ? (
                        (() => {
                          const m = marks[run.answers.indexOf(a)];
                          if (m.score == null) return <span>{m.kind === 'pending' ? t('marking…') : '—'}</span>;
                          return <b className={m.score >= pass ? 'is-ok' : 'is-low'}>{m.score}</b>;
                        })()
                      ) : (
                        <span>{t('next')}</span>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
            <div className="zs-sofar__bar" role="img" aria-label={t('Average {n}, pass mark {p}', { n: avg, p: pass })}>
              <span style={{ width: `${(avg / 75) * 100}%` }} />
              <i style={{ left: `${(pass / 75) * 100}%` }} />
            </div>
            {marking.errors > 0 && <p className="zs-muted zs-sofar__note">{marking.errors === 1 ? t('1 answer could not be marked, so it is left out.') : t('{n} answers could not be marked, so they are left out.', { n: marking.errors })}</p>}
            {marking.mode === 'ai' && <p className="zs-muted zs-sofar__note">{t('Marked by the AI')}</p>}
            <p className="zs-muted zs-sofar__note">
              {avg >= pass ? t('Pass mark {p} · you are above it', { p: pass }) : t('Pass mark {p} · {n} points to go', { p: pass, n: pass - avg })}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
