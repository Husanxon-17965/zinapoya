// The quick fixes of S19 (/step/:id/help/:fix). Each is short and ends with one main button:
// "Try again", which opens the step again as a retry (new questions, hints on — spec 4.4).
//   model  · a model answer to read and listen to, the block's new words marked
//   drill  · 4 short sentences with the missing move ("because… for example…"), said out loud
//   words / cards / missed · word cards one at a time (the missed ones only for "missed")
import { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { useT } from '../../../../i18n/index.js';
import { speak, stopSpeaking } from '../../../../shared/lib/speech.js';
import { DRILLS, MODEL_ANSWERS, SPEAK_SETS, WORD_SETS, blockWords } from '../../data/stepContent.js';
import { useSayCheck } from '../../lib/sayCheck.js';
import { fixesFor } from '../../lib/help.js';
import { ZS_PATHS } from '../../routes.js';
import WordCard from '../../ui/WordCard.jsx';
import ZIcon from '../../ui/Icon.jsx';
import { useLastMiss } from './StepHelp.jsx';

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The text with the block's words marked (word endings allowed: "look" also marks "looking"). */
function MarkWords({ text, words }) {
  if (!words.length) return text;
  const re = new RegExp(`(${words.map((w) => w.text.split(/\s+/).map((x) => `${escape(x)}\\w*`).join('\\s+')).join('|')})`, 'gi');
  return text.split(re).map((part, i) => (i % 2 ? <mark key={i} className="zs-mk-good">{part}</mark> : <span key={i}>{part}</span>));
}

function ListenButton({ text }) {
  const t = useT();
  const [on, setOn] = useState(false);
  useEffect(() => () => stopSpeaking(), []);
  function toggle() {
    if (on) {
      stopSpeaking();
      setOn(false);
      return;
    }
    setOn(true);
    Promise.resolve(speak(text, { rate: 0.9 })).finally(() => setOn(false));
  }
  return (
    <button type="button" className="zs-btn zs-btn--secondary zs-qfix__listen" onClick={toggle} aria-pressed={on}>
      <ZIcon name={on ? 'check' : 'speaker'} size={16} />
      {on ? t('Stop') : t('Listen')}
    </button>
  );
}

function ModelFix({ step, stair }) {
  const t = useT();
  const model = MODEL_ANSWERS[step.n];
  if (!model) return null;
  return (
    <section className="zs-card zs-qfix__model">
      <span className="zs-label">{t('Model answer · {level}', { level: stair.to })}</span>
      <h2 className="zs-qfix__q">{model.question}</h2>
      <p className="zs-marked" lang="en">
        <MarkWords text={model.text} words={blockWords(step.block)} />
      </p>
      <div className="zs-qfix__row">
        <ListenButton text={model.text} />
        <span className="zs-muted">{t('Marked: this block’s new words. Notice the reason and the example in each answer.')}</span>
      </div>
    </section>
  );
}

function DrillLine({ text, onDone }) {
  const t = useT();
  const { state, heard, listen } = useSayCheck(text);
  useEffect(() => {
    if (state === 'right' || state === 'unchecked') onDone();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);
  const ok = state === 'right' || state === 'unchecked';
  return (
    <li className={`zs-card zs-qfix__line ${ok ? 'is-ok' : ''}`}>
      <p lang="en">{text}</p>
      <div className="zs-qfix__row">
        <button type="button" className="zs-ibtn" aria-label={t('Listen to this sentence')} onClick={() => speak(text, { rate: 0.9 })}>
          <ZIcon name="speaker" size={16} />
        </button>
        <button type="button" className={`zs-sayright is-${state}`} onClick={listen} disabled={state === 'listening'}>
          <ZIcon name={ok ? 'check' : 'mic'} size={13} stroke={2.2} />
          {state === 'listening' ? t('Listening…') : state === 'right' ? t('Well said ✓') : state === 'unchecked' ? t('Said ✓') : state === 'wrong' ? t('Try again') : t('Say it')}
        </button>
        {state === 'wrong' && heard && <span className="zs-muted">{t('We heard: “{h}”', { h: heard })}</span>}
      </div>
    </li>
  );
}

function DrillFix({ step }) {
  const t = useT();
  const kind = SPEAK_SETS[step.n]?.items[0].kind;
  const drill = DRILLS[kind === 'card' ? 'card' : kind === 'debate' ? 'debate' : 'short'];
  const [done, setDone] = useState(() => new Set());
  return (
    <section className="zs-qfix__drill">
      <p className="zs-card zs-qfix__slip">
        <b>{t('Your biggest slip:')}</b> {t(drill.slip)}
      </p>
      <p className="zs-muted">{t('Say each sentence out loud. {n} of {total} done.', { n: done.size, total: drill.lines.length })}</p>
      <ol className="zs-qfix__lines">
        {drill.lines.map((l, i) => (
          <DrillLine key={l} text={l} onDone={() => setDone((d) => new Set(d).add(i))} />
        ))}
      </ol>
    </section>
  );
}

function CardsFix({ words }) {
  const t = useT();
  const [i, setI] = useState(0);
  const last = i >= words.length - 1;
  return (
    <section className="zs-qfix__cards">
      <p className="zs-muted">{t('Word {n} of {total}', { n: i + 1, total: words.length })}</p>
      <WordCard key={words[i].id} word={words[i]} />
      {!last && (
        <button type="button" className="zs-btn zs-btn--secondary" onClick={() => setI(i + 1)}>
          {t('Next word')} →
        </button>
      )}
    </section>
  );
}

export default function HelpFix({ step, stair }) {
  const t = useT();
  const { fix: fixId } = useParams();
  const res = useLastMiss(step);
  const fix = fixesFor(step.type).find((f) => f.id === fixId);
  if (step.state === 'done' || !fix) return <Navigate to={ZS_PATHS.step(step.id)} replace />;
  // A warm-up comes before any retry after 3 hard tries.
  if (step.warmup) return <Navigate to={`${ZS_PATHS.step(step.id)}/warmup`} replace />;

  const stepWords = step.type === 'words' ? WORD_SETS[step.n] || [] : blockWords(step.block);
  const missed = res?.missed?.length ? stepWords.filter((w) => res.missed.includes(w.id)) : stepWords;
  const nWords = step.type === 'words' ? 6 : stepWords.length;

  return (
    <div className="zs-page zs-qfix">
      <Link to={`${ZS_PATHS.step(step.id)}/help`} className="zs-help__back">
        <ZIcon name="chevron-left" size={14} stroke={2.4} />
        {t('Back')} · {t('Step {n}', { n: step.n })}
      </Link>
      <div>
        <span className="zs-label">{t('Quick fix · {n} min', { n: fix.mins })}</span>
        <h1 className="zs-title">{t(fix.title, { n: nWords })}</h1>
      </div>

      {fixId === 'model' && <ModelFix step={step} stair={stair} />}
      {fixId === 'drill' && <DrillFix step={step} />}
      {(fixId === 'words' || fixId === 'cards') && stepWords.length > 0 && <CardsFix words={stepWords} />}
      {fixId === 'missed' && missed.length > 0 && <CardsFix words={missed} />}

      <div className="zs-help__actions">
        <Link to={ZS_PATHS.step(step.id)} className="zs-btn zs-btn--primary">
          {t('Try again')} →
        </Link>
        <span className="zs-muted zs-help__rule">{step.type === 'speak' ? t('New questions on the same topic, with hints on.') : t('The quiz gives a hint this time.')}</span>
      </div>
    </div>
  );
}
