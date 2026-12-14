// WordCard (spec S14b): kind chip and the exam part it is good for, the word with a listen button,
// a simple meaning, an example sentence, a tip, and "Say it in your own sentence".
import { useT } from '../../../i18n/index.js';
import { speak } from '../../../shared/lib/speech.js';
import { useSayCheck } from '../lib/sayCheck.js';
import ZIcon from './Icon.jsx';
import './word.css';

export const SHELF_NAMES = {
  topic: 'Topic word',
  mostTested: 'Most tested',
  phrasal: 'Phrasal verb',
  idiom: 'Idiom',
  structure: 'Structure',
  linking: 'Linking word',
  collocation: 'Collocation',
};
const SHELF_TONE = { topic: 'violet', mostTested: 'amber', phrasal: 'coral', idiom: 'coral', structure: 'amber', linking: 'blue', collocation: 'teal' };

export default function WordCard({ word, onSaid }) {
  const t = useT();
  const { state, heard, listen } = useSayCheck(word.text);

  async function say() {
    const res = await listen();
    if (res === 'right' || res === 'unchecked') onSaid?.(word);
  }

  const parts = word.parts.map((p) => t('Part {n}', { n: p })).join(', ');
  return (
    <article className="zs-card zs-word">
      <div className="zs-word__top">
        <span className={`zs-kind is-${SHELF_TONE[word.shelf] || 'violet'}`}>
          {t(SHELF_NAMES[word.shelf] || 'Word')}
          {word.topic ? ` · ${t(word.topic)}` : ''}
        </span>
        <span className="zs-muted zs-word__part">{t('Good for {parts}', { parts })}</span>
      </div>
      <div className="zs-word__head">
        <h2 className="zs-word__text" lang="en">
          {word.text}
        </h2>
        <button type="button" className="zs-ibtn zs-word__listen" aria-label={t('Listen to “{w}”', { w: word.text })} onClick={() => speak(word.text, { rate: 0.85 })}>
          <ZIcon name="speaker" size={18} />
        </button>
      </div>
      <p className="zs-word__meaning">{t(word.meaning)}</p>
      <p className="zs-word__example" lang="en">
        “{word.example}”
      </p>
      {word.tip && <p className="zs-muted zs-word__tip">{t(word.tip)}</p>}
      <button type="button" className={`zs-btn zs-word__say is-${state}`} onClick={say} disabled={state === 'listening'}>
        <ZIcon name={state === 'right' || state === 'unchecked' ? 'check' : 'mic'} size={18} />
        {state === 'listening'
          ? t('Listening… say your sentence')
          : state === 'right'
            ? t('We heard it ✓')
            : state === 'unchecked'
              ? t('Said ✓')
              : t('Say it in your own sentence')}
      </button>
      <p className="zs-word__heard" aria-live="polite">
        {state === 'wrong' && (heard ? t('We heard: “{h}”. Try again and use “{w}”.', { h: heard, w: word.text }) : t('We did not hear it. Try again, a little louder.'))}
        {state === 'unchecked' && t('This browser cannot check speech, so we count it as said.')}
      </p>
    </article>
  );
}
