// Story builder, new look (classic game "story"): a real Part 2 card (speaking/data/part2.js). Plan the story on
// a 6-panel story map (at least 4 notes), then tell it in 2 minutes. Past-tense verbs pop up as you say them,
// and each panel of the map ticks itself off when your story uses it. Score as before: 50 per past verb + words.
// Rules: lib/classics.js. Answer box: ui/SpokenAnswer.jsx.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useT } from '../../../../i18n/index.js';
import { primeSpeech, speak, stopSpeaking, unlockAudio } from '../../../../shared/lib/speech.js';
import { sfx } from '../../../../shared/lib/sound.js';
import { pick } from '../../../../shared/lib/steps.js';
import { PART2 } from '../../../speaking/data/part2.js';
import { STORY, STORY_MAP, planUsed, storyScore } from '../../lib/classics.js';
import { useSpokenAnswer } from '../../lib/useSpokenAnswer.js';
import { ZS_PATHS } from '../../routes.js';
import ClassicEnd from '../../ui/ClassicEnd.jsx';
import SpokenAnswer from '../../ui/SpokenAnswer.jsx';
import ZIcon from '../../ui/Icon.jsx';
import '../../ui/classic.css';
import '../../ui/spoken.css';

const ICONS = { when: '🕒', where: '📍', who: '👥', what: '💥', feel: '❤️', lesson: '💡' };

function MarkPast({ text, verbs }) {
  const set = new Set(verbs);
  return text.split(/(\s+)/).map((w, i) => {
    const bare = w.toLowerCase().replace(/[^a-z']/g, '');
    return set.has(bare) ? <mark key={i}>{w}</mark> : <span key={i}>{w}</span>;
  });
}

export default function StoryBuilder() {
  const t = useT();
  const a = useSpokenAnswer();
  const [round, setRound] = useState(0);
  const card = useMemo(() => pick(PART2), [round]);
  const [plan, setPlan] = useState({});
  const [phase, setPhase] = useState('plan'); // plan | tell | end
  const [left, setLeft] = useState(STORY.seconds);
  const [story, setStory] = useState('');
  const done = useRef(false);
  const filled = STORY_MAP.filter(([k]) => plan[k]?.trim()).length;
  const liveText = phase === 'tell' ? a.text : story;
  const live = storyScore(liveText);
  const used = new Set(planUsed(plan, liveText));
  const lastVerbs = useRef(0);

  useEffect(() => () => stopSpeaking(), []);

  // A new past-tense verb: a pop.
  useEffect(() => {
    if (phase === 'tell' && live.verbs.length > lastVerbs.current) sfx('pop');
    lastVerbs.current = live.verbs.length;
  }, [live.verbs.length, phase]);

  useEffect(() => {
    if (phase !== 'tell') return undefined;
    const timer = setInterval(() => {
      const rest = STORY.seconds - a.elapsed();
      if (rest <= 0) {
        clearInterval(timer);
        setLeft(0);
        finish();
      } else setLeft(rest);
    }, 200);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  function tell() {
    primeSpeech();
    unlockAudio();
    sfx('start');
    done.current = false;
    setLeft(STORY.seconds);
    setPhase('tell');
    a.listenAfter(speak(`${card.title}. ${card.questions.join(' ')}`));
  }

  function finish() {
    if (done.current) return;
    done.current = true;
    stopSpeaking();
    setStory(a.stop());
    setPhase('end');
  }

  const Card = (
    <section className="zs-sb__card">
      <span className="zs-sb__cardlabel">{t('Topic card')}</span>
      <h2>{card.title}</h2>
      <ul>
        {card.questions.map((q) => (
          <li key={q}>{q}</li>
        ))}
      </ul>
    </section>
  );

  // A plain function, not a component: a component made inside render would remount (and lose input focus) on every key.
  const storyMap = (editable) => (
    <ol className="zs-sb__map">
      {STORY_MAP.map(([k, label, eg], n) => (
        <li key={k} className={`zs-sb__panel ${plan[k]?.trim() ? 'is-filled' : ''} ${!editable && used.has(k) ? 'is-used' : ''}`}>
          <span className="zs-sb__num" aria-hidden="true">
            {!editable && used.has(k) ? '✓' : n + 1}
          </span>
          <span className="zs-sb__icon" aria-hidden="true">
            {ICONS[k]}
          </span>
          {editable ? (
            <label>
              <b>{t(label)}</b>
              <input value={plan[k] || ''} maxLength={80} placeholder={eg} onChange={(e) => setPlan({ ...plan, [k]: e.target.value })} />
            </label>
          ) : (
            <span className="zs-sb__note">
              <b>{t(label)}</b>
              <span>{plan[k] || '—'}</span>
            </span>
          )}
        </li>
      ))}
    </ol>
  );

  if (phase === 'end') {
    const r = storyScore(story);
    return (
      <div className="zs-page zs-cl">
        <ClassicEnd
          game="story"
          score={r.score}
          stars={r.stars}
          title={t('{n} past-tense verbs', { n: r.verbs.length })}
          detail={{ card: card.id, verbs: r.verbs.length }}
          againLabel={t('New story')}
          onAgain={() => {
            setRound((x) => x + 1);
            setPlan({});
            setStory('');
            setPhase('plan');
          }}
        >
          <div className="zs-sb__verbs">
            {r.verbs.map((v) => (
              <span key={v}>{v}</span>
            ))}
          </div>
          <p className="zs-soft">
            {!story
              ? t('We did not get the words of your story, so the verbs could not be counted.')
              : r.verbs.length >= 8
                ? t('Great storytelling, with lots of past tenses!')
                : t('Try to use more past verbs: was, went, felt, decided, realised…')}{' '}
            {t('You used {n} of your {m} story-map notes.', { n: used.size, m: filled })}
          </p>
          {story && (
            <p className="zs-sb__story">
              <MarkPast text={story} verbs={r.verbs} />
            </p>
          )}
        </ClassicEnd>
      </div>
    );
  }

  return (
    <div className="zs-page zs-cl">
      <div className="zs-cl__top">
        <Link to={ZS_PATHS.games} className="zs-btn zs-btn--secondary">
          {t('Leave')}
        </Link>
        <span className="zs-cl__count">{phase === 'plan' ? t('Plan your story ({n}/6)', { n: filled }) : t('Tell your story')}</span>
        {phase === 'tell' && <span className={`zs-pd__clock ${left <= 15 ? 'is-low' : ''}`}>{Math.floor(left / 60)}:{String(Math.ceil(left) % 60).padStart(2, '0')}</span>}
      </div>

      {phase === 'plan' ? (
        <div className="zs-sb__layout">
          <div className="zs-sb__left">
            <span className="zs-label">{t('Classic · Part 2 storytelling')}</span>
            <h1 className="zs-sb__title">{t('Story builder')}</h1>
            <p className="zs-soft">{t('Great Part 2 answers are stories. Write short notes (key words only!) on the story map, then tell it in 2 minutes.')}</p>
            {Card}
            <button type="button" className="zs-sb__other" onClick={() => setRound((x) => x + 1)}>
              {t('Different card')}
            </button>
          </div>
          <section className="zs-card zs-sb__right">
            {storyMap(true)}
            <button type="button" className="zs-btn zs-btn--primary zs-btn--block" onClick={tell} disabled={filled < STORY.minNotes}>
              <ZIcon name="mic" size={16} />
              {filled < STORY.minNotes ? t('Fill at least {n} panels', { n: STORY.minNotes }) : t('Tell my story')}
            </button>
            <label className="zs-cl__typeswitch">
              <input type="checkbox" checked={a.typing} onChange={(e) => a.setTyping(e.target.checked)} disabled={!a.canListen} /> {t('Type my story instead of speaking')}
            </label>
          </section>
        </div>
      ) : (
        <div className="zs-sb__layout">
          <div className="zs-sb__left">
            {Card}
            {storyMap(false)}
          </div>
          <section className="zs-card zs-sb__right" aria-live="polite">
            <div className="zs-sb__counter">
              <strong>{live.verbs.length}</strong>
              <span>{t('past-tense verbs')}</span>
            </div>
            <div className="zs-sb__verbs is-live">
              {live.verbs.map((v) => (
                <span key={v}>{v}</span>
              ))}
            </div>
            <SpokenAnswer answer={a} onSubmit={finish} label={t('The end')} placeholder={t('Two years ago, I…')} />
          </section>
        </div>
      )}
    </div>
  );
}
