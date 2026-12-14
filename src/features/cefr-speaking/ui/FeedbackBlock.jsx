// FeedbackBlock (spec S07): AI feedback opens right under the answer — what was good, the 2 biggest
// fixes with the corrected sentence, a better version at the next level, words to save (★), and
// "Ask about this answer…". Until the AI is connected the content is a sample, and says so.
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useT } from '../../../i18n/index.js';
import { useStore, toggleSavedWord } from '../lib/store.js';
import { useSayCheck } from '../lib/sayCheck.js';
import { ZS_PATHS } from '../routes.js';
import ZIcon from './Icon.jsx';

/** Transcript with marks: { good } strong phrase · { wrong, right } fix · { filler } · plain text. */
export function MarkedText({ parts }) {
  return (
    <p className="zs-marked">
      {parts.map((p, i) =>
        typeof p === 'string' ? (
          <span key={i}>{p}</span>
        ) : p.good ? (
          <mark key={i} className="zs-mk-good">
            {p.good}
          </mark>
        ) : p.wrong ? (
          <span key={i}>
            <s className="zs-mk-wrong">{p.wrong}</s> <mark className="zs-mk-right">{p.right}</mark>
          </span>
        ) : (
          <span key={i} className="zs-mk-filler">
            {p.filler}
          </span>
        ),
      )}
    </p>
  );
}

function SayItRight({ text }) {
  const t = useT();
  const { state, listen } = useSayCheck(text);
  const label =
    state === 'listening' ? t('Listening…') : state === 'right' ? t('Well said ✓') : state === 'wrong' ? t('Try again') : state === 'unchecked' ? t('Said ✓') : t('Say it right');
  return (
    <button type="button" className={`zs-sayright is-${state}`} onClick={listen} disabled={state === 'listening'}>
      <ZIcon name="mic" size={13} stroke={2.2} />
      {label}
    </button>
  );
}

export default function FeedbackBlock({ feedback, level, goal, words = [], question, startOpen = true }) {
  const t = useT();
  const navigate = useNavigate();
  const { savedWords } = useStore();
  const [open, setOpen] = useState(startOpen);
  const [ask, setAsk] = useState('');

  const send = (text) => {
    const q = (text || ask).trim();
    if (!q) return;
    navigate(ZS_PATHS.coach, { state: { text: q, question } });
  };

  return (
    <section className="zs-fb" aria-label={t('AI feedback')}>
      <button type="button" className="zs-fb__head" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span className="zs-fb__spark" aria-hidden="true">
          ✦
        </span>
        <span className="zs-fb__title">
          <b>{t('AI feedback')}</b>
          <span className="zs-muted">{t('Written for {level}, aiming for {goal} · opens by itself after every answer', { level, goal })}</span>
        </span>
        <span className="zs-fb__toggle">{open ? t('Hide') : t('Show')}</span>
      </button>

      {open && (
        <div className="zs-fb__body">
          {feedback.summary && <p className="zs-fb__summary">{feedback.summary}</p>}
          <div className="zs-fb__criteria">
            {feedback.criteria.map((c) => (
              <div key={c.k} className={`zs-crit is-${c.tone}`}>
                <div className="zs-crit__top">
                  <span>{t(c.k)}</span>
                  <b>{t(c.v)}</b>
                </div>
                <div className="zs-crit__bar">
                  <span style={{ width: `${c.pct}%` }} />
                </div>
                <p>{t(c.note)}</p>
              </div>
            ))}
          </div>

          {feedback.praise?.length > 0 && (
            <div>
              <h2 className="zs-fb__h">{t('What was good')}</h2>
              <ul className="zs-fb__praise">
                {feedback.praise.slice(0, 3).map((p) => (
                  <li key={p.quote}>
                    <mark className="zs-mk-good">“{p.quote}”</mark> <span className="zs-muted">{p.why}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {feedback.fixes.length > 0 && (
          <div>
            <h2 className="zs-fb__h">{t('Fix these {n} and your score goes up', { n: feedback.fixes.length })}</h2>
            <div className="zs-fb__fixes">
              {feedback.fixes.map((f) => (
                <div key={f.bad} className="zs-fix">
                  <div className="zs-fix__text">
                    <div>
                      <s className="zs-mk-wrong">{f.bad}</s> → <b>{f.good}</b>
                    </div>
                    <p className="zs-muted">{t(f.why)}</p>
                  </div>
                  <SayItRight text={f.good} />
                </div>
              ))}
            </div>
          </div>
          )}

          {(feedback.nextLevel.tip || feedback.nextLevel.shape) && (
          <div className="zs-fb__next">
            <span className="zs-label">{t('One step to {goal}', { goal })}</span>
            <p>{t(feedback.nextLevel.tip)}</p>
            {feedback.nextLevel.shape && <p className="zs-fb__shape">{feedback.nextLevel.shape}</p>}
          </div>
          )}

          {words.length > 0 && (
            <div>
              <h2 className="zs-fb__h">{t('Words to borrow next time')}</h2>
              <div className="zs-wordchips">
                {words.map((w) => {
                  const on = savedWords.includes(w.text);
                  return (
                    <button key={w.id} type="button" className={`zs-wordchip zs-wordchip--save ${on ? 'is-on' : ''}`} aria-pressed={on} onClick={() => toggleSavedWord(w.text)}>
                      {w.text} <span>{on ? `★ ${t('saved')}` : `+ ${t('save')}`}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <form
            className="zs-fb__ask"
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
          >
            <label htmlFor="zs-ask">{t('Still unsure? Ask about this answer')}</label>
            <div className="zs-fb__askrow">
              <input id="zs-ask" value={ask} onChange={(e) => setAsk(e.target.value)} placeholder={t('Ask about this answer…')} />
              <button type="submit" className="zs-ibtn zs-fb__send" aria-label={t('Send question')} disabled={!ask.trim()}>
                <ZIcon name="arrow" size={18} stroke={2.2} />
              </button>
            </div>
            <div className="zs-fb__asks">
              {feedback.asks.map((q) => (
                <button key={q} type="button" className="zs-chip zs-chip--btn" onClick={() => send(t(q))}>
                  {t(q)}
                </button>
              ))}
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
