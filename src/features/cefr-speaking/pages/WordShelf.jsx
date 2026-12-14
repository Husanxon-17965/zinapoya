// S14b One shelf (spec): back arrow, the shelf name, "3 of 5" and a 5-segment bar, one big word
// card, then two buttons: Still learning / I know it. "Still learning" words come back tomorrow and
// again in 3 days (lib/words.js). /words/today = Today's 5 words; /words/:shelf = 5 at a time.
import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { useT } from '../../../i18n/index.js';
import { SHELVES, TOPIC_COUNT, WORDS_BY_ID, shelfWords, stairBlockWords } from '../data/wordBank.js';
import { dailyOf, markWord, useStair } from '../lib/store.js';
import { nextDue, pickPractice, pickSession, todayISO } from '../lib/words.js';
import { ZS_PATHS } from '../routes.js';
import WordCard from '../ui/WordCard.jsx';
import ZIcon from '../ui/Icon.jsx';
import './words.css';

/** "Tuesday 17 December" style date for "comes back on …". */
const niceDate = (iso, lang) => new Date(`${iso}T12:00:00`).toLocaleDateString(lang || 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

function Head({ title, sub, pos, total }) {
  const t = useT();
  return (
    <>
      <div className="zs-shelfhead">
        <Link to={ZS_PATHS.words} className="zs-ibtn zs-shelfhead__back" aria-label={t('Back to all word shelves')}>
          <ZIcon name="chevron-left" size={18} stroke={2.4} />
        </Link>
        <div className="zs-shelfhead__text">
          <h1>{title}</h1>
          {sub && <p className="zs-muted">{sub}</p>}
        </div>
        {total > 0 && <span className="zs-shelfhead__count">{t('{n} of {total}', { n: Math.min(pos + 1, total), total })}</span>}
      </div>
      {total > 0 && (
        <div className="zs-wsegs" aria-hidden="true" style={{ gridTemplateColumns: `repeat(${total}, 1fr)` }}>
          {Array.from({ length: total }, (_, i) => (
            <span key={i} className={i < pos ? 'is-done' : i === pos ? 'is-now' : ''} />
          ))}
        </div>
      )}
    </>
  );
}

/** One round of up to 5 words. The list is fixed when the round starts. */
function Round({ words, title, sub, onMore, moreLabel, empty }) {
  const t = useT();
  const [i, setI] = useState(0);
  const [marks, setMarks] = useState({});

  if (!words.length) {
    return (
      <>
        <Head title={title} sub={sub} pos={0} total={0} />
        {empty}
      </>
    );
  }

  if (i >= words.length) {
    const known = words.filter((w) => marks[w.id] === 'know').length;
    return (
      <>
        <Head title={title} sub={sub} pos={words.length} total={words.length} />
        <section className="zs-card zs-wsum" aria-live="polite">
          <h2>{t('Round done.')}</h2>
          <p className="zs-soft">
            {t('{n} you know', { n: known })} · {t('{n} back tomorrow', { n: words.length - known })}
          </p>
          <ul className="zs-wsum__list">
            {words.map((w) => (
              <li key={w.id} className={marks[w.id] === 'know' ? 'is-ok' : 'is-again'}>
                <span aria-hidden="true">{marks[w.id] === 'know' ? '✓' : '↻'}</span>
                <span lang="en">{w.text}</span>
                <span className="zs-sr">{marks[w.id] === 'know' ? t('known') : t('still learning')}</span>
              </li>
            ))}
          </ul>
          <div className="zs-wsum__btns">
            {onMore && (
              <button type="button" className="zs-btn zs-btn--primary" onClick={onMore}>
                {moreLabel}
              </button>
            )}
            <Link to={ZS_PATHS.words} className={`zs-btn ${onMore ? 'zs-btn--secondary' : 'zs-btn--primary'}`}>
              {t('Back to shelves')}
            </Link>
          </div>
        </section>
      </>
    );
  }

  const w = words[i];
  function mark(kind) {
    markWord(w.id, kind);
    setMarks((m) => ({ ...m, [w.id]: kind }));
    setI(i + 1);
  }
  return (
    <>
      <Head title={title} sub={sub} pos={i} total={words.length} />
      <WordCard key={w.id} word={w} />
      <div className="zs-words-step__btns">
        <button type="button" className="zs-btn zs-btn--secondary" onClick={() => mark('still')}>
          {t('Still learning')}
        </button>
        <button type="button" className="zs-btn zs-btn--primary" onClick={() => mark('know')}>
          {t('I know it')}
        </button>
      </div>
      <p className="zs-muted zs-words-step__note">{t('“Still learning” words come back tomorrow and in 3 days.')}</p>
    </>
  );
}

function TodayRound() {
  const t = useT();
  const data = useStair();
  const [round, setRound] = useState(0);
  // Fixed when the page opens (and on "practise again"), so the list does not move while you work.
  const [setup] = useState(() => {
    const d = dailyOf(data, todayISO());
    const blockIds = new Set(stairBlockWords(data.summary.current?.block ?? 0).map((w) => w.id));
    const stepN = (data.summary.current?.block ?? 0) * 8 + 1;
    return { ids: d.ids, done: d.done, uses: d.ids.some((id) => blockIds.has(id)) ? stepN : null };
  });
  const all = setup.ids.map((id) => WORDS_BY_ID.get(id)).filter(Boolean);
  const todo = round === 0 ? all.filter((w) => !setup.done.includes(w.id)) : all;
  const title = t('Today’s {n} words', { n: all.length });
  const sub = setup.uses ? `${t('Daily vocabulary')} · ${t('Step {n} uses these', { n: setup.uses })}` : t('Daily vocabulary');
  return (
    <Round
      key={round}
      words={todo}
      title={title}
      sub={sub}
      onMore={() => setRound((r) => r + 1)}
      moreLabel={t('Go through them again')}
      empty={
        <section className="zs-card zs-wsum">
          <h2>{t('Done for today ✓')}</h2>
          <p className="zs-soft">{t('You went through all {n} words. New ones are ready tomorrow.', { n: all.length })}</p>
          <div className="zs-wsum__btns">
            <button type="button" className="zs-btn zs-btn--secondary" onClick={() => setRound((r) => r + 1)}>
              {t('Go through them again')}
            </button>
            <Link to={ZS_PATHS.words} className="zs-btn zs-btn--primary">
              {t('Back to shelves')}
            </Link>
          </div>
        </section>
      }
    />
  );
}

function ShelfRound({ shelf }) {
  const t = useT();
  const { words: progress, savedWords } = useStair();
  const list = shelfWords(shelf.id, savedWords);
  const today = todayISO();
  // Each round's words are picked when it starts and then stay put (marking a word changes the store).
  const [round, setRound] = useState(() => ({ n: 0, practice: false, words: pickSession(list, progress, today) }));

  function more() {
    setRound((r) => ({ n: r.n + 1, practice: false, words: pickSession(list, progress, today) }));
  }
  function practise() {
    setRound((r) => ({ n: r.n + 1, practice: true, words: pickPractice(list, progress, today) }));
  }
  const nextBatch = pickSession(list, progress, today).length > 0;
  const waiting = nextDue(list, progress);

  const empty =
    shelf.id === 'saved' && !list.length ? (
      <section className="zs-card zs-wsum">
        <h2>{t('No saved words yet')}</h2>
        <p className="zs-soft">{t('Tap “+ save” on a word in your AI feedback, and it lands here.')}</p>
        <Link to={ZS_PATHS.words} className="zs-btn zs-btn--primary">
          {t('Back to shelves')}
        </Link>
      </section>
    ) : (
      <section className="zs-card zs-wsum">
        <h2>{waiting ? t('All caught up on this shelf') : t('You know every word here ✓')}</h2>
        <p className="zs-soft">{waiting ? t('Your “still learning” words come back on {d}.', { d: niceDate(waiting) }) : t('{n} words known. Practise a few to keep them fresh.', { n: list.length })}</p>
        <div className="zs-wsum__btns">
          <button type="button" className="zs-btn zs-btn--primary" onClick={practise}>
            {t('Practise 5 known words')}
          </button>
          <Link to={ZS_PATHS.words} className="zs-btn zs-btn--secondary">
            {t('Back to shelves')}
          </Link>
        </div>
      </section>
    );

  return (
    <Round
      key={round.n}
      words={round.words}
      title={t(shelf.name)}
      sub={t(shelf.line, { n: TOPIC_COUNT })}
      onMore={!round.practice && nextBatch ? more : null}
      moreLabel={t('Next {n} words', { n: 5 })}
      empty={empty}
    />
  );
}

export default function WordShelf() {
  const { shelf: id } = useParams();
  const shelf = SHELVES.find((s) => s.id === id);
  if (id !== 'today' && !shelf) return <Navigate to={ZS_PATHS.words} replace />;
  return <div className="zs-page zs-shelfpage">{id === 'today' ? <TodayRound /> : <ShelfRound key={id} shelf={shelf} />}</div>;
}
