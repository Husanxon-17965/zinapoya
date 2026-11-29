// The structures tab: grammar patterns that lift the grammar score, each with examples, the common mistake
// and a one-tap check. Checks solved are remembered on this device.
import { useMemo, useState } from 'react';
import { useT } from '../../../i18n/index.js';
import { speak } from '../../../shared/lib/speech.js';
import { sfx } from '../../../shared/lib/sound.js';
import { shuffle } from '../../../shared/lib/steps.js';
import { useUz } from '../components/useUz.jsx';
import { STRUCTURES, STRUCTURE_GROUPS, boldParts, plain } from './structures.js';
import { CHECKS_KEY, useStoredMap } from './useStored.js';
import { Badge } from './bits.jsx';

function Bold({ text }) {
  return boldParts(text).map((p, i) => (p.bold ? <b key={i}>{p.text}</b> : <span key={i}>{p.text}</span>));
}

function Check({ s, onAnswer }) {
  const t = useT();
  const [round, setRound] = useState(0);
  // Options in a new order for each card and each try (the right answer is not always in the same place).
  const order = useMemo(() => shuffle([0, 1, 2]), [round]);
  const [picked, setPicked] = useState(null);
  const done = picked !== null;
  const [before, after] = s.quiz.question.split('___');

  function pick(k) {
    if (done) return;
    const ok = k === s.quiz.answer;
    sfx(ok ? 'correct' : 'wrong');
    setPicked(k);
    onAnswer(ok);
  }

  return (
    <div className={`st-check ${done ? (picked === s.quiz.answer ? 'is-ok' : 'is-no') : ''}`}>
      <p className="st-check__q">
        <span className="st-check__label">✏️ {t('Check yourself')}</span>
        {before}
        <span className="st-blank">{done ? s.quiz.options[s.quiz.answer] : '_____'}</span>
        {after}
      </p>
      <div className="st-check__opts">
        {order.map((k) => {
          const state = !done ? '' : k === s.quiz.answer ? 'is-right' : k === picked ? 'is-wrong' : 'is-dim';
          return (
            <button key={k} type="button" className={`st-opt ${state}`} onClick={() => pick(k)} disabled={done}>
              {s.quiz.options[k]}
            </button>
          );
        })}
      </div>
      {done && (
        <p className="st-check__msg">
          {picked === s.quiz.answer ? `🎉 ${t('Correct!')}` : `💡 ${t('Not quite — look at the right answer above.')}`}
          {picked !== s.quiz.answer && (
            <button type="button" className="btn btn--ghost btn--small" onClick={() => (setPicked(null), setRound((r) => r + 1))}>
              ↻ {t('Try again')}
            </button>
          )}
        </p>
      )}
    </div>
  );
}

export default function Structures() {
  const t = useT();
  const [uz] = useUz();
  const [group, setGroup] = useState('all');
  const [checks, setCheck] = useStoredMap(CHECKS_KEY);
  const solved = STRUCTURES.filter((s) => checks[s.id] === true).length;
  const list = group === 'all' ? STRUCTURES : STRUCTURES.filter((s) => s.group === group);

  return (
    <div className="st">
      <div className="card st-progress">
        <div>
          <strong>
            🏆 {t('{a} of {b} checks right', { a: solved, b: STRUCTURES.length })}
          </strong>
          <p className="muted small">{t('Use 2–3 of these in every text: the examiner rewards a range of grammar.')}</p>
        </div>
        <div className="ww-meter" role="progressbar" aria-valuemin={0} aria-valuemax={STRUCTURES.length} aria-valuenow={solved}>
          <span style={{ width: `${(solved / STRUCTURES.length) * 100}%` }} />
        </div>
      </div>

      <div className="ww-chips" role="group" aria-label={t('Group')}>
        <button type="button" className={group === 'all' ? 'is-on' : ''} aria-pressed={group === 'all'} onClick={() => (sfx('click'), setGroup('all'))}>
          {t('All')} <small>{STRUCTURES.length}</small>
        </button>
        {STRUCTURE_GROUPS.map((g) => (
          <button key={g.id} type="button" className={group === g.id ? 'is-on' : ''} aria-pressed={group === g.id} onClick={() => (sfx('click'), setGroup(g.id))}>
            <span aria-hidden="true">{g.emoji}</span> {uz ? g.uz : t(g.label)} <small>{STRUCTURES.filter((s) => s.group === g.id).length}</small>
          </button>
        ))}
      </div>

      <div className="st-list">
        {list.map((s) => {
          const g = STRUCTURE_GROUPS.find((x) => x.id === s.group);
          return (
            <article key={s.id} className={`card st-card st-card--${s.group}`}>
              <header className="st-card__head">
                <span className="st-card__group" aria-hidden="true">
                  {g.emoji}
                </span>
                <code className="st-pattern">{s.pattern}</code>
                <Badge kind="level" value={s.level} />
                {checks[s.id] === true && (
                  <span className="st-done" title={t('Check right')}>
                    ✓
                  </span>
                )}
              </header>
              <p className="st-use">🎯 {uz ? s.uz : t(s.use)}</p>
              <ul className="st-examples">
                {s.examples.map((e) => (
                  <li key={e.text}>
                    <span>
                      “<Bold text={e.text} />”
                    </span>
                    <span className="ww-phrase__tags">
                      <Badge kind="register" value={e.register} />
                      <button type="button" className="icon-btn" title={t('Listen to the sentence')} aria-label={t('Listen to the sentence')} onClick={() => speak(plain(e.text))}>
                        🔊
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
              <div className="st-mistake">
                <p>
                  <span aria-hidden="true">❌</span> <s>{s.mistake.wrong}</s>
                </p>
                <p>
                  <span aria-hidden="true">✅</span> {s.mistake.right}
                </p>
              </div>
              {/* A check counts once answered right; a wrong try never takes a ✓ away. */}
              <Check s={s} onAnswer={(ok) => (ok || checks[s.id] !== true) && setCheck(s.id, ok)} />
            </article>
          );
        })}
      </div>
    </div>
  );
}
