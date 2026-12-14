// One answer's real result (S07 look): the AI score ring, the recording, what was said with marks,
// a better version, and the AI feedback block. Follows the answer as it is saved, written down and
// marked (lib/answer.js); says plainly when that is not possible (signed out, AI off, nothing heard).
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useT } from '../../../../i18n/index.js';
import { useApp } from '../../../../app/state.jsx';
import { retryMarking, toBlock, useAnswer } from '../../lib/answer.js';
import FeedbackBlock, { MarkedText } from '../../ui/FeedbackBlock.jsx';
import { ScoreRing } from '../../ui/voice.jsx';
import { Player } from '../step/SpeakFeedback.jsx';

const WAIT = {
  saving: 'Saving your answer…',
  listening: 'The AI is writing down what you said…',
  scoring: 'The AI is marking your answer…',
};

export default function AnswerResult({ answerKey, step, n, total, level, goal, startOpen }) {
  const t = useT();
  const { addAttempt, patchAttempt } = useApp();
  const a = useAnswer(answerKey);
  const [tab, setTab] = useState('said');
  if (!a) return null;

  const done = a.status === 'done';
  const block = done ? toBlock(a.feedback, a.scores, a.transcript, a.score, a.duration) : null;
  const heading = step.part === '2' ? step.label : step.prompt;

  return (
    <article className="zs-pres">
      <section className="zs-card zs-fbq">
        <div className="zs-fbq__top">
          <div className="zs-fbq__text">
            <span className="zs-label zs-fbq__label">
              {total > 1 ? t('Question {n} of {total}', { n, total }) : t('Part {n}', { n: step.part })}
            </span>
            <h2 className="zs-fbq__q">{heading}</h2>
          </div>
          {done && a.score != null && <ScoreRing score={a.score} />}
        </div>
        <Player answer={{ url: a.url, levels: a.levels, duration: a.duration, n }} />

        {WAIT[a.status] && (
          <p className="zs-pres__wait" role="status">
            <span className="zs-spinner zs-spinner--s" aria-hidden="true" /> {t(WAIT[a.status])}
          </p>
        )}
        {a.status === 'signed-out' && (
          <p className="zs-pres__note">
            {t('Log in to save your answers and get AI feedback.')} <Link to={`/login?next=${encodeURIComponent(window.location.pathname)}`}>{t('Log in')}</Link>
          </p>
        )}
        {a.status === 'no-ai' && <p className="zs-pres__note">{t('Your answer is saved. AI marking is switched off on this copy of the site.')}</p>}
        {a.status === 'silent' && <p className="zs-pres__note">{t('We could not hear any words in this answer. Check your microphone and try again.')}</p>}
        {a.status === 'error' && (
          <div className="zs-pres__note is-error" role="alert">
            <p>{t(a.error)}</p>
            <button type="button" className="zs-btn zs-btn--secondary" onClick={() => retryMarking(answerKey, { addAttempt, patchAttempt })}>
              {t('Ask the AI again')}
            </button>
          </div>
        )}
        {done && (
          <div className="zs-fbq__stats">
            <span>{t('{n} words', { n: block.stats.words })}</span>
            <span>{t('{n} words a minute', { n: block.stats.wpm })}</span>
            {block.stats.fillers > 0 && <span className="is-amber">{t('{n} filler', { n: block.stats.fillers })}</span>}
            <span className="is-coral">{t('{n} grammar fixes', { n: block.stats.fixes })}</span>
            <span className="is-teal">{t('{n} strong phrases', { n: block.stats.strong })}</span>
          </div>
        )}
      </section>

      {done && (
        <>
          <section className="zs-card zs-said">
            <div className="zs-tabs" role="tablist" aria-label={t('Your answer')}>
              <button type="button" role="tab" aria-selected={tab === 'said'} onClick={() => setTab('said')}>
                {t('What you said')}
              </button>
              <button type="button" role="tab" aria-selected={tab === 'better'} onClick={() => setTab('better')} disabled={!block.better}>
                {t('Better version')}
              </button>
            </div>
            <div role="tabpanel">{tab === 'said' ? <MarkedText parts={block.marked} /> : <p className="zs-marked">{block.better}</p>}</div>
          </section>
          <FeedbackBlock feedback={block} level={level} goal={goal} words={[]} question={heading} startOpen={startOpen ?? n === 1} />
        </>
      )}
    </article>
  );
}
