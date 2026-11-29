// /writing/words — words for writing (plan section 8): topic packs, the Function Phrase Bank, the Linker ladder.
// ?tab=phrases / ?tab=linkers opens a tab directly.
import { Link, useSearchParams } from 'react-router-dom';
import { useApp } from '../../../app/state.jsx';
import { useT } from '../../../i18n/index.js';
import { speak } from '../../../shared/lib/speech.js';
import { sfx } from '../../../shared/lib/sound.js';
import useSaved from '../../words/components/useSaved.js';
import { UzToggle, useUz } from '../components/useUz.jsx';
import { WRITING_PACKS, PHRASE_BANK, LINKER_LADDER, LINKER_JOBS } from './data.js';
import { Badge, SaveStar } from './bits.jsx';
import '../writing.css';
import './words.css';

const TABS = [
  ['packs', '🗂️', 'Topic packs'],
  ['phrases', '🧩', 'Phrase bank'],
  ['linkers', '🪜', 'Linker ladder'],
];
const PART_LABEL = { '1.1': 'Task 1.1', '1.2': 'Task 1.2', 2: 'Part 2', both: 'Part 1 and 2' };

export default function WordsHome() {
  const t = useT();
  const [uz] = useUz();
  const { user } = useApp();
  const saved = useSaved();
  const [params, setParams] = useSearchParams();
  const tab = TABS.some(([k]) => k === params.get('tab')) ? params.get('tab') : 'packs';
  const pick = (k) => {
    sfx('click');
    setParams(k === 'packs' ? {} : { tab: k }, { replace: true });
  };

  return (
    <div className="w-page ww-page">
      <nav className="section-crumbs">
        <Link to="/cefr">🗣️ CEFR</Link> <span aria-hidden="true">›</span> <Link to="/writing">✍️ {t('Writing')}</Link> <span aria-hidden="true">›</span>{' '}
        <span>📚 {t('Words')}</span>
      </nav>
      <div className="ww-head">
        <div>
          <h1>📚 {t('Words for writing')}</h1>
          <p className="muted">{t('Topic words, ready phrases for each job in an email or post, and linking words from B1 to C1.')}</p>
        </div>
        <UzToggle />
      </div>

      <div className="tabs ww-tabs" role="tablist">
        {TABS.map(([k, emoji, label]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} className={`tab ${tab === k ? 'tab--on' : ''}`} onClick={() => pick(k)}>
            {emoji} {t(label)}
          </button>
        ))}
      </div>

      {tab === 'packs' && (
        <div className="vocab-grid">
          {WRITING_PACKS.map((p) => (
            <Link key={p.id} to={`/writing/words/${p.id}`} className="vocab-card" style={{ '--c': p.color }} onClick={() => sfx('click')}>
              <span className="vocab-card__emoji">{p.emoji}</span>
              <h3>{t(p.title)}</h3>
              <p>{t(p.intro)}</p>
              <div className="vocab-card__meta">
                <span>{t('{n} words', { n: p.words.length })}</span>
                {['B1', 'B2', 'C1'].map((l) => {
                  const n = p.words.filter((w) => w.level === l).length;
                  return n ? <span key={l}>{l} · {n}</span> : null;
                })}
              </div>
            </Link>
          ))}
        </div>
      )}

      {tab === 'phrases' && (
        <>
          <p className="card ww-warn">
            ⚠️ {uz
              ? 'Iboralarni g‘isht kabi ishlating, tayyor matn sifatida emas: rasmiy mezonlar yodlangan, ko‘chirilgan javobga 1-ball beradi.'
              : t('Use phrases as building blocks, not as a memorised text: the official rules give band 1 to memorised, copied answers.')}
          </p>
          <div className="ww-groups">
            {PHRASE_BANK.map((g) => (
              <section key={g.id} className="card ww-group">
                <h3>
                  <span aria-hidden="true">{g.emoji}</span> {t(g.job)}
                  <small className="ww-part">{t(PART_LABEL[g.part])}</small>
                </h3>
                <p className="ww-tip">💡 {uz ? g.uz : t(g.tip)}</p>
                <ul className="ww-phrases">
                  {g.items.map((x) => (
                    <li key={x.text}>
                      <span className="ww-phrase">{x.text}</span>
                      <span className="ww-phrase__tags">
                        <Badge kind="register" value={x.register} />
                        <Badge kind="level" value={x.level} />
                        <button type="button" className="icon-btn" title={t('Listen')} aria-label={t('Listen')} onClick={() => speak(x.text.replace(/…/g, ''))}>
                          🔊
                        </button>
                        {user && <SaveStar text={x.text} refId={`w-${g.id}`} saved={saved} />}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </>
      )}

      {tab === 'linkers' && (
        <div className="ww-ladder">
          {[...LINKER_LADDER].reverse().map((step, n) => (
            <section key={step.level} className={`card ww-rung ww-rung--${step.level.toLowerCase()}`} style={{ '--rung': LINKER_LADDER.length - 1 - n }}>
              <h3>
                <Badge kind="level" value={step.level} /> {uz ? step.uz : t(step.note)}
              </h3>
              <div className="ww-linkers">
                {step.items.map(([w, job]) => (
                  <button key={w} type="button" className="ww-linker" onClick={() => speak(w)} title={t('Listen')}>
                    <strong>{w}</strong>
                    <small>{uz ? LINKER_JOBS[job].uz : t(LINKER_JOBS[job].label)}</small>
                  </button>
                ))}
              </div>
            </section>
          ))}
          <p className="muted small ww-ladder__foot">🪜 {t('Climb one step at a time: use the B2 linkers well before you try C1.')}</p>
        </div>
      )}
    </div>
  );
}
