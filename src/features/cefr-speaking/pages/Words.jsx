// S14 Words, simplified (spec): title and one line, a big "Today's 5 words" card, then a grid of
// 8 shelves (icon, name, one line, progress bar). No tabs, no busy lists.
import { Link } from 'react-router-dom';
import { useT } from '../../../i18n/index.js';
import { SHELVES, TOPIC_COUNT, WORDS_BY_ID, shelfWords } from '../data/wordBank.js';
import { useStair, useWordsToday } from '../lib/store.js';
import { shelfStats, todayISO } from '../lib/words.js';
import { ZS_PATHS } from '../routes.js';
import ZIcon from '../ui/Icon.jsx';
import './words.css';

function TodayCard() {
  const t = useT();
  const today = useWordsToday();
  const texts = today.ids.map((id) => WORDS_BY_ID.get(id)?.text).filter(Boolean);
  const finished = today.total > 0 && today.left === 0;
  return (
    <Link to={ZS_PATHS.shelf('today')} className={`zs-today-words ${finished ? 'is-done' : ''}`}>
      <span className="zs-today-words__n" aria-hidden="true">
        {finished ? '✓' : today.total}
      </span>
      <span className="zs-today-words__text">
        <span className="zs-today-words__label">{t('Daily vocabulary')}</span>
        <span className="zs-today-words__title">{t('Today’s {n} words', { n: today.total })}</span>
        <span className="zs-today-words__list" lang="en">
          {texts.join(' · ')}
        </span>
      </span>
      <span className="zs-dots" role="img" aria-label={t('{n} of {total} done', { n: today.done, total: today.total })}>
        {today.ids.map((id, i) => (
          <span key={id} className={i < today.done ? 'is-on' : ''} />
        ))}
      </span>
      <span className="zs-btn zs-btn--primary zs-today-words__go">
        {finished ? t('Done for today ✓') : today.done ? t('Continue · {n} left', { n: today.left }) : t('Start · {n} words', { n: today.total })}
      </span>
    </Link>
  );
}

export default function Words() {
  const t = useT();
  const { user, words: progress, savedWords } = useStair();
  const today = todayISO();

  return (
    <div className="zs-page zs-words">
      <header>
        <h1 className="zs-title">{t('Words')}</h1>
        <p className="zs-muted zs-words__line">{t('Pick one shelf. Every list is at your level, {level}, and ready for the exam.', { level: user.level })}</p>
      </header>

      <TodayCard />

      <section className="zs-shelves" aria-label={t('Word shelves')}>
        {SHELVES.map((sh) => {
          const list = shelfWords(sh.id, savedWords);
          const st = shelfStats(list, progress, today);
          const pct = sh.id === 'saved' ? (list.length ? 100 : 0) : st.total ? Math.round((st.known / st.total) * 100) : 0;
          return (
            <Link key={sh.id} to={ZS_PATHS.shelf(sh.id)} className="zs-shelf zs-card" style={{ '--shelf': sh.colour }}>
              <span className="zs-shelf__top">
                <span className="zs-shelf__icon" aria-hidden="true">
                  <ZIcon name={sh.icon} size={20} />
                </span>
                {sh.tag && <span className="zs-shelf__tag">{t(sh.tag)}</span>}
                {st.due > 0 && <span className="zs-shelf__due">{t('{n} to review', { n: st.due })}</span>}
              </span>
              <span>
                <span className="zs-shelf__name">{t(sh.name)}</span>
                <span className="zs-shelf__line">{t(sh.line, { n: TOPIC_COUNT })}</span>
              </span>
              <span className="zs-shelf__bar">
                <span className="zs-shelf__track" aria-hidden="true">
                  <span style={{ width: `${pct}%` }} />
                </span>
                <span className="zs-shelf__count">
                  {sh.id === 'saved' ? t('{n} words', { n: list.length }) : t('{n} / {total}', { n: st.known, total: st.total })}
                  {sh.id !== 'saved' && <span className="zs-sr"> {t('known')}</span>}
                </span>
              </span>
            </Link>
          );
        })}
      </section>

      <p className="zs-muted zs-words__foot">{t('Words you learn here come back inside your stair steps and in the AI feedback, so you use them in real answers.')}</p>
    </div>
  );
}
