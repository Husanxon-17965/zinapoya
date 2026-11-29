// /writing/words/:id — one topic pack: flip cards (word, level, register → meaning, Uzbek, example, collocations).
import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { useApp } from '../../../app/state.jsx';
import { useT } from '../../../i18n/index.js';
import { speak } from '../../../shared/lib/speech.js';
import { sfx } from '../../../shared/lib/sound.js';
import { findTerm } from '../../../shared/lib/text.js';
import useSaved from '../../words/components/useSaved.js';
import { UzToggle, useUz } from '../components/useUz.jsx';
import { getTask } from '../data/index.js';
import { findPack, LEVELS } from './data.js';
import { Badge, SaveStar } from './bits.jsx';
import '../writing.css';
import './words.css';

// Bold the word inside its example sentence.
function Highlight({ text, term }) {
  const hit = findTerm(text, term);
  if (!hit) return text;
  return (
    <>
      {text.slice(0, hit[0])}
      <b>{text.slice(hit[0], hit[1])}</b>
      {text.slice(hit[1])}
    </>
  );
}

function WordCard({ w, packId, saved, showStar }) {
  const t = useT();
  const [uz] = useUz();
  const [flipped, setFlipped] = useState(false);
  const flip = () => {
    sfx('flip');
    setFlipped((f) => !f);
  };
  return (
    <div
      className={`flip ww-flip ${flipped ? 'flip--on' : ''}`}
      role="button"
      tabIndex={0}
      aria-pressed={flipped}
      onClick={flip}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), flip())}
    >
      <div className="flip__inner">
        <div className="flip__front">
          <span className="ww-flip__badges">
            <Badge kind="level" value={w.level} />
            <Badge kind="register" value={w.register} />
          </span>
          <strong>{w.word}</strong>
          <small>{w.pos}</small>
          <span className="flip__hint">{t('tap to see the meaning')}</span>
        </div>
        <div className="flip__back">
          <div className="flip__top">
            <strong>{w.word}</strong>
            <span>
              <button type="button" className="icon-btn" title={t('Listen')} aria-label={t('Listen')} onClick={(e) => (e.stopPropagation(), speak(w.word.replace(/\(.*?\)/g, '')))}>
                🔊
              </button>
              {showStar && <SaveStar text={w.word} refId={`w-${packId}`} saved={saved} />}
            </span>
          </div>
          <p className="flip__meaning">{w.meaning}</p>
          {uz && (
            <p className="ww-flip__uz">
              <span className="ww-flip__uztag">O‘zb</span> {w.uz}
            </p>
          )}
          <p className="flip__example">
            “<Highlight text={w.example} term={w.word} />”
            <button type="button" className="icon-btn" title={t('Listen to the sentence')} aria-label={t('Listen to the sentence')} onClick={(e) => (e.stopPropagation(), speak(w.example))}>
              🔊
            </button>
          </p>
          <p className="ww-flip__colls">
            {w.collocations.map((c) => (
              <span key={c}>{c}</span>
            ))}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function WordPack() {
  const t = useT();
  const { id } = useParams();
  const { user } = useApp();
  const saved = useSaved();
  const [level, setLevel] = useState('all');
  const pack = findPack(id);
  if (!pack) return <Navigate to="/writing/words" replace />;
  const shown = level === 'all' ? pack.words : pack.words.filter((w) => w.level === level);
  const tasks = pack.tasks.map((x) => getTask(x.part, x.id)).filter(Boolean);

  return (
    <div className="w-page ww-page" style={{ '--c': pack.color }}>
      <nav className="section-crumbs">
        <Link to="/writing">✍️ {t('Writing')}</Link> <span aria-hidden="true">›</span> <Link to="/writing/words">📚 {t('Words')}</Link>{' '}
        <span aria-hidden="true">›</span> <span>{t(pack.title)}</span>
      </nav>
      <section className="vocab-hero ww-hero">
        <span className="vocab-hero__emoji" aria-hidden="true">
          {pack.emoji}
        </span>
        <div>
          <h1>{t(pack.title)}</h1>
          <p>{t(pack.intro)}</p>
        </div>
      </section>

      <div className="ww-bar">
        <div className="ww-filter" role="group" aria-label={t('Level')}>
          {['all', ...LEVELS].map((l) => {
            const n = l === 'all' ? pack.words.length : pack.words.filter((w) => w.level === l).length;
            if (!n) return null;
            return (
              <button key={l} type="button" className={level === l ? 'is-on' : ''} aria-pressed={level === l} onClick={() => (sfx('click'), setLevel(l))}>
                {l === 'all' ? t('All') : l} <small>{n}</small>
              </button>
            );
          })}
        </div>
        <UzToggle />
      </div>
      <p className="muted small ww-legend">
        <Badge kind="register" value="formal" /> {t('for emails to a company or a manager')} · <Badge kind="register" value="informal" /> {t('for emails to a friend')} ·{' '}
        <Badge kind="register" value="neutral" /> {t('fine in both')}
      </p>

      <div className="flip-grid">
        {shown.map((w) => (
          <WordCard key={w.word} w={w} packId={pack.id} saved={saved} showStar={!!user} />
        ))}
      </div>

      {tasks.length > 0 && (
        <section className="card ww-use">
          <h3>✍️ {t('Use these words in a real task')}</h3>
          <div className="ww-use__list">
            {tasks.map((task) => (
              <Link key={`${task.part}-${task.id}`} to={`/writing/${task.part}/${task.id}`} className="ww-use__task">
                <span aria-hidden="true">{task.emoji}</span>
                <span>
                  <strong>{task.title}</strong>
                  <small>{t(task.part === '2' ? 'Part 2' : `Task ${task.part}`)}</small>
                </span>
                <span className="arrow" aria-hidden="true">
                  →
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
