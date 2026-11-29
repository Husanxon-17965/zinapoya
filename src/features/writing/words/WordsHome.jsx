// /writing/words — words for writing (plan section 8): topic packs, phrase bank, structures, linker ladder.
// ?tab=phrases / structures / linkers opens a tab directly.
import { Link, useSearchParams } from 'react-router-dom';
import { useApp } from '../../../app/state.jsx';
import { useT } from '../../../i18n/index.js';
import { speak } from '../../../shared/lib/speech.js';
import { sfx } from '../../../shared/lib/sound.js';
import useSaved from '../../words/components/useSaved.js';
import { UzToggle, useUz } from '../components/useUz.jsx';
import { WRITING_PACKS, LINKER_LADDER, LEVELS } from './data.js';
import { PHRASE_BANK } from './phrases.js';
import { STRUCTURES } from './structures.js';
import { PHRASAL_VERBS } from './phrasalVerbs.js';
import { IDIOMS } from './idioms.js';
import { KNOWN_KEY, knownId, useStoredMap } from './useStored.js';
import { Badge } from './bits.jsx';
import PhraseBank from './PhraseBank.jsx';
import Structures from './Structures.jsx';
import LinkerLadder from './LinkerLadder.jsx';
import PhrasalVerbs from './PhrasalVerbs.jsx';
import Idioms from './Idioms.jsx';
import '../writing.css';
import './words.css';

const ALL_WORDS = WRITING_PACKS.flatMap((p) => p.words.map((w) => ({ ...w, pack: p })));
const COUNTS = {
  packs: ALL_WORDS.length,
  phrases: PHRASE_BANK.reduce((n, g) => n + g.items.length, 0),
  structures: STRUCTURES.length,
  linkers: LINKER_LADDER.reduce((n, l) => n + l.items.length, 0),
  phrasal: PHRASAL_VERBS.length,
  idioms: IDIOMS.length,
};
const TABS = [
  ['packs', '🗂️', 'Topic packs', 'words'],
  ['phrases', '🧩', 'Phrase bank', 'phrases'],
  ['structures', '🏗️', 'Structures', 'structures'],
  ['linkers', '🪜', 'Linker ladder', 'linkers'],
  ['phrasal', '🔀', 'Phrasal verbs', 'phrasal'],
  ['idioms', '🎭', 'Idioms', 'idioms'],
];

/** The same word for everyone all day, a new one tomorrow. */
const wordOfTheDay = () => ALL_WORDS[Math.floor(Date.now() / 86400000) % ALL_WORDS.length];

function WordOfTheDay() {
  const t = useT();
  const [uz] = useUz();
  const w = wordOfTheDay();
  return (
    <section className="ww-wotd" style={{ '--c': w.pack.color }}>
      <div className="ww-wotd__top">
        <small>⭐ {t('Word of the day')}</small>
        <span>
          <Badge kind="level" value={w.level} /> <Badge kind="register" value={w.register} />
        </span>
      </div>
      <p className="ww-wotd__word">
        {w.word}
        <button type="button" className="icon-btn" title={t('Listen')} aria-label={t('Listen')} onClick={() => speak(w.word.replace(/\(.*?\)/g, ''))}>
          🔊
        </button>
      </p>
      <p className="ww-wotd__meaning">{uz ? w.uz : w.meaning}</p>
      <p className="ww-wotd__example">“{w.example}”</p>
      <Link to={`/writing/words/${w.pack.id}`} className="ww-wotd__link" onClick={() => sfx('click')}>
        {w.pack.emoji} {t(w.pack.title)} →
      </Link>
    </section>
  );
}

export default function WordsHome() {
  const t = useT();
  const { user } = useApp();
  const saved = useSaved();
  const [known] = useStoredMap(KNOWN_KEY);
  const [params, setParams] = useSearchParams();
  const tab = TABS.some(([k]) => k === params.get('tab')) ? params.get('tab') : 'packs';
  const pick = (k) => {
    sfx('click');
    setParams(k === 'packs' ? {} : { tab: k }, { replace: true });
  };
  const knownIn = (p) => p.words.filter((w) => known[knownId(p.id, w.word)]).length;
  const knownAll = WRITING_PACKS.reduce((n, p) => n + knownIn(p), 0);

  return (
    <div className="w-page ww-page">
      <nav className="section-crumbs">
        <Link to="/cefr">🗣️ CEFR</Link> <span aria-hidden="true">›</span> <Link to="/writing">✍️ {t('Writing')}</Link> <span aria-hidden="true">›</span>{' '}
        <span>📚 {t('Words')}</span>
      </nav>

      <section className="ww-banner">
        <div className="ww-banner__text">
          <h1>📚 {t('Words for writing')}</h1>
          <p>{t('Topic words, ready phrases for each job in an email or post, grammar structures and linking words from B1 to C1.')}</p>
          <UzToggle />
        </div>
        <div className="ww-stats">
          {TABS.map(([k, emoji, label, unit]) => (
            <button key={k} type="button" className={`ww-stat ${tab === k ? 'is-on' : ''}`} onClick={() => pick(k)}>
              <span className="ww-stat__n">{COUNTS[k]}</span>
              <span className="ww-stat__l">
                {emoji} {t(unit)}
              </span>
            </button>
          ))}
        </div>
      </section>

      <div className="ww-tabs" role="tablist">
        {TABS.map(([k, emoji, label]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? 'is-on' : ''} onClick={() => pick(k)}>
            <span aria-hidden="true">{emoji}</span> {t(label)}
          </button>
        ))}
      </div>

      {tab === 'packs' && (
        <>
          <div className="ww-packs-top">
            <WordOfTheDay />
            <div className="card ww-mine">
              <strong>🧠 {t('Words you know')}</strong>
              <p className="ww-mine__n">
                {knownAll} <small>/ {ALL_WORDS.length}</small>
              </p>
              <div className="ww-meter" role="progressbar" aria-valuemin={0} aria-valuemax={ALL_WORDS.length} aria-valuenow={knownAll}>
                <span style={{ width: `${(knownAll / ALL_WORDS.length) * 100}%` }} />
              </div>
              <p className="muted small">{t('Flip a card and tap “I know it”. Saved on this device.')}</p>
            </div>
          </div>
          <div className="ww-packs">
            {WRITING_PACKS.map((p) => {
              const k = knownIn(p);
              return (
                <Link key={p.id} to={`/writing/words/${p.id}`} className="ww-pack" style={{ '--c': p.color }} onClick={() => sfx('click')}>
                  <span className="ww-pack__emoji" aria-hidden="true">
                    {p.emoji}
                  </span>
                  <h3>{t(p.title)}</h3>
                  <p>{t(p.intro)}</p>
                  <div className="ww-pack__levels" aria-label={t('Levels')}>
                    {LEVELS.map((l) => {
                      const n = p.words.filter((w) => w.level === l).length;
                      return n ? (
                        <span key={l} className={`ww-pack__lv ww-pack__lv--${l.toLowerCase()}`} style={{ flex: n }} title={`${l}: ${n}`}>
                          {l}
                        </span>
                      ) : null;
                    })}
                  </div>
                  <div className="ww-pack__foot">
                    <span>{t('{n} words', { n: p.words.length })}</span>
                    <span className={k ? 'ww-pack__known' : ''}>{k ? `✓ ${k}/${p.words.length}` : t('Start')} →</span>
                  </div>
                  <div className="ww-meter ww-meter--thin" aria-hidden="true">
                    <span style={{ width: `${(k / p.words.length) * 100}%` }} />
                  </div>
                </Link>
              );
            })}
          </div>
        </>
      )}

      {tab === 'phrases' && <PhraseBank saved={saved} user={user} />}
      {tab === 'structures' && <Structures />}
      {tab === 'linkers' && <LinkerLadder />}
      {tab === 'phrasal' && <PhrasalVerbs />}
      {tab === 'idioms' && <Idioms />}
    </div>
  );
}
