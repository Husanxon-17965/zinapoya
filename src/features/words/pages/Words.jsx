// 12 · Words for speaking: topic words, useful phrases and saved items in one page, plus flashcards.
// /vocab, /vocab/:id (a topic) and /phrases all open here. Saved items are bookmarks (useSaved).
// "Say it" listens once; each word shows up to 3 dots = times said right (this browser).
import { useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useT } from '../../../i18n/index.js';
import { listenOnce, recognitionSupported, speak, stopSpeaking } from '../../../shared/lib/speech.js';
import { shuffle } from '../../../shared/lib/steps.js';
import { sfx } from '../../../shared/lib/sound.js';
import { findTerm } from '../../../shared/lib/text.js';
import { saidRight } from '../../progress/lib/mistakes.js';
import { Button, IconButton, PartTag } from '../../speaking/ui/controls.jsx';
import SpIcon from '../../speaking/ui/Icon.jsx';
import useSaved from '../components/useSaved.js';
import { PHRASE_GROUPS } from '../data/phrases.js';
import { VOCAB, findTopic } from '../data/vocab.js';
import './words.css';

const DAY_GOAL = 20;
const DOTS = 3;

// ---- small per-browser progress ----
const SAID_KEY = 'zp_word_said';
const DAY_KEY = 'zp_words_today';
const readJSON = (k, d) => {
  try {
    return JSON.parse(localStorage.getItem(k)) ?? d;
  } catch {
    return d;
  }
};
const writeJSON = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {
    /* ignore */
  }
};
const today = () => new Date().toISOString().slice(0, 10);
const norm = (s) => String(s).toLowerCase().trim();
function readDay() {
  const d = readJSON(DAY_KEY, null);
  return d && d.date === today() ? d.words : [];
}

/** Every item of a topic: words, then idioms, in one shape. */
const itemsOf = (topic) => [
  ...topic.words.map((w) => ({ text: w.word, pos: w.pos, meaning: w.meaning, example: w.example, topic: topic.id })),
  ...topic.idioms.map((w) => ({ text: w.idiom, pos: 'idiom', meaning: w.meaning, example: w.example, topic: topic.id })),
];
const ALL_ITEMS = VOCAB.flatMap(itemsOf);
const shortTitle = (title) => title.split(/ & |, /)[0];

function useWordProgress() {
  const [said, setSaid] = useState(() => readJSON(SAID_KEY, {}));
  const [day, setDay] = useState(readDay);
  function practised(text) {
    const words = readDay();
    if (!words.includes(norm(text))) {
      const next = [...words, norm(text)];
      writeJSON(DAY_KEY, { date: today(), words: next });
      setDay(next);
    }
  }
  function saidOk(text) {
    const map = readJSON(SAID_KEY, {});
    map[norm(text)] = Math.min(DOTS, (map[norm(text)] || 0) + 1);
    writeJSON(SAID_KEY, map);
    setSaid(map);
    practised(text);
  }
  return { dots: (text) => said[norm(text)] || 0, saidOk, practised, today: day.length };
}

export default function Words() {
  const t = useT();
  const { id } = useParams();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const saved = useSaved();
  const progress = useWordProgress();
  const [tab, setTab] = useState(pathname === '/phrases' ? 'phrases' : 'topics');
  const [cards, setCards] = useState(null);
  const topic = findTopic(id) || VOCAB[0];
  const items = useMemo(() => itemsOf(topic), [topic]);
  const mine = saved.saved.filter((b) => b.kind === 'phrase');

  if (cards) {
    return (
      <div className="wd">
        <Flashcards items={cards} onKnown={(x) => progress.practised(x.text)} onClose={() => setCards(null)} />
      </div>
    );
  }

  const savedItems = mine.map((b) => ALL_ITEMS.find((x) => norm(x.text) === norm(b.text)) || { text: b.text });
  const deck = tab === 'saved' ? savedItems : items;

  return (
    <div className="wd">
      <header className="wd__top">
        <div>
          <h1 className="sp-h1">{t('Words for speaking')}</h1>
          <p className="wd-muted">{t('Learn a word, hear it, then say it out loud. We tell you if we heard it right.')}</p>
        </div>
        <div className="wd__goal">
          <span className="wd-muted">{t('Today')}</span>
          <b className="sp-num">
            {Math.min(progress.today, DAY_GOAL)} / {DAY_GOAL}
          </b>
          <span className="wd__goalbar" role="progressbar" aria-valuemin={0} aria-valuemax={DAY_GOAL} aria-valuenow={Math.min(progress.today, DAY_GOAL)} aria-label={t('Words practised today')}>
            <span style={{ width: `${Math.min(100, (progress.today / DAY_GOAL) * 100)}%` }} />
          </span>
          {tab !== 'phrases' && (
            <Button kind="secondary" icon="book" className="wd__cards" disabled={!deck.length} onClick={() => setCards(shuffle(deck))}>
              {t('Flashcards')}
            </Button>
          )}
        </div>
      </header>

      <div className="wd-tabs" role="tablist">
        {[
          ['topics', t('Topic words')],
          ['phrases', t('Useful phrases')],
          ['saved', `${t('Saved')} (${mine.length})`],
        ].map(([k, label]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? 'is-on' : ''} onClick={() => setTab(k)}>
            {label}
          </button>
        ))}
      </div>

      {tab === 'topics' && (
        <div className="wd__body">
          <nav className="wd-topics sp-card" aria-label={t('Topics')}>
            {VOCAB.map((tp) => {
              const list = itemsOf(tp);
              const done = list.filter((x) => progress.dots(x.text) >= DOTS).length;
              return (
                <button
                  key={tp.id}
                  type="button"
                  className={`wd-topic ${tp.id === topic.id ? 'is-on' : ''}`}
                  aria-current={tp.id === topic.id ? 'page' : undefined}
                  onClick={() => navigate(`/vocab/${tp.id}`, { replace: true })}
                >
                  <span className="wd-topic__name">{t(shortTitle(tp.title))}</span>
                  <small className="sp-num" title={t('{a} of {b} learned', { a: done, b: list.length })}>
                    {done}/{list.length}
                  </small>
                  <span className="wd-topic__bar" aria-hidden="true">
                    <span style={{ width: `${(done / list.length) * 100}%` }} />
                  </span>
                </button>
              );
            })}
          </nav>
          <div className="wd__main">
            <div className="wd-grid">
              {items.map((x) => (
                <WordCard key={x.text} x={x} saved={saved} dots={progress.dots(x.text)} onRight={() => progress.saidOk(x.text)} />
              ))}
            </div>
            {topic.structures.length > 0 && (
              <section className="wd-patterns sp-card">
                <h2 className="sp-h4">{t('Sentence patterns')}</h2>
                <ul>
                  {topic.structures.map((s) => (
                    <li key={s.pattern}>
                      <b>{s.pattern}</b>
                      <span className="wd-muted">{s.meaning}</span>
                      <span className="wd-ex">
                        “{s.example}”
                        <IconButton icon="speaker" label={t('Listen')} size={30} kind="ghost" onClick={() => speak(s.example)} />
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
      )}

      {tab === 'phrases' && (
        <div className="wd-phrases">
          {PHRASE_GROUPS.map((p) => (
            <section key={p.part} className="wd-pcard sp-card">
              <header>
                <PartTag part={p.part} />
                <h2 className="sp-h4">{t(p.title)}</h2>
              </header>
              {p.groups.map((g) => (
                <div key={g.name} className="wd-pgroup">
                  <h3>{t(g.name)}</h3>
                  <ul>
                    {g.items.map((s) => (
                      <li key={s}>
                        <button type="button" className="wd-phrase" onClick={() => speak(s)} title={t('Listen')}>
                          <SpIcon name="speaker" size={14} /> {s}
                        </button>
                        <SaveButton text={s} refId={p.part} saved={saved} />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>
          ))}
        </div>
      )}

      {tab === 'saved' &&
        (savedItems.length === 0 ? (
          <div className="wd-empty sp-card">
            <SpIcon name="bookmark" size={28} />
            <h2 className="sp-h4">{t('Nothing saved yet')}</h2>
            <p className="wd-muted">{t('Press the bookmark on any word or phrase to keep it here. Then practise them all with Flashcards.')}</p>
          </div>
        ) : (
          <div className="wd-grid wd-grid--saved">
            {savedItems.map((x) =>
              x.meaning ? (
                <WordCard key={x.text} x={x} saved={saved} dots={progress.dots(x.text)} onRight={() => progress.saidOk(x.text)} />
              ) : (
                <article key={x.text} className="wd-card wd-card--short sp-card">
                  <p className="wd-card__word wd-card__word--s">{x.text}</p>
                  <div className="wd-card__foot">
                    <IconButton icon="speaker" label={t('Listen')} onClick={() => speak(x.text)} />
                    <SaveButton text={x.text} saved={saved} />
                  </div>
                </article>
              ),
            )}
          </div>
        ))}
    </div>
  );
}

function SaveButton({ text, refId, saved }) {
  const t = useT();
  const on = saved.isSaved(text);
  return (
    <IconButton
      icon="bookmark"
      kind="ghost"
      size={32}
      label={on ? t('Remove from saved') : t('Save')}
      aria-pressed={on}
      className={`wd-save ${on ? 'is-on' : ''}`}
      onClick={() => {
        sfx(on ? 'click' : 'pop');
        saved.toggle(text, refId);
      }}
    />
  );
}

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

function WordCard({ x, saved, dots, onRight }) {
  const t = useT();
  const [state, setState] = useState(''); // '' | listening | right | wrong
  const [heard, setHeard] = useState('');
  const listenRef = useRef(null);
  const canListen = recognitionSupported();

  async function say() {
    if (state === 'listening') {
      listenRef.current?.stop();
      return;
    }
    stopSpeaking();
    setState('listening');
    const l = listenOnce({ timeoutMs: 6000 });
    listenRef.current = l;
    try {
      const guesses = await l.result;
      const ok = guesses.some((g) => saidRight(g, x.text));
      setHeard(guesses[0] || '');
      setState(ok ? 'right' : 'wrong');
      sfx(ok ? 'correct' : 'wrong');
      if (ok) onRight();
    } catch {
      setHeard('');
      setState('wrong');
    }
  }

  return (
    <article className={`wd-card sp-card ${state === 'right' ? 'is-right' : ''}`}>
      <div className="wd-card__head">
        <p className="wd-card__word">{x.text}</p>
        <SaveButton text={x.text} refId={x.topic} saved={saved} />
      </div>
      <p className="wd-card__pos">{t(x.pos)}</p>
      <p className="wd-card__meaning">{x.meaning}</p>
      <p className="wd-card__ex">
        “<Highlight text={x.example} term={x.text} />”
      </p>
      {state === 'right' && <p className="wd-card__msg is-right">✓ {t('Great, we heard it!')}</p>}
      {state === 'wrong' && (
        <p className="wd-card__msg is-wrong">
          {heard ? `${t('We heard:')} “${heard}”. ` : ''}
          {t('Listen and try again.')}
        </p>
      )}
      <div className="wd-card__foot">
        <IconButton icon="speaker" label={t('Listen')} onClick={() => speak(`${x.text}. ${x.example}`)} />
        {canListen && (
          <Button kind="voice" size="s" icon="mic" className={`wd-say ${state === 'listening' ? 'is-listening' : ''}`} onClick={say}>
            {state === 'listening' ? t('Listening…') : t('Say it')}
          </Button>
        )}
        <span className="wd-dots" title={t('Said right {n} of {total} times', { n: dots, total: DOTS })}>
          {Array.from({ length: DOTS }, (_, i) => (
            <i key={i} className={i < dots ? 'is-on' : ''} />
          ))}
        </span>
      </div>
    </article>
  );
}

function Flashcards({ items: first, onKnown, onClose }) {
  const t = useT();
  const [items, setItems] = useState(first);
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState(0);
  const [again, setAgain] = useState([]);
  const x = items[i];

  if (!x) {
    return (
      <div className="wd-fc sp-card wd-fc--end">
        <SpIcon name="star" size={36} />
        <h1 className="sp-h2">{t('All cards done!')}</h1>
        <p>{t('You knew {a} of {b}.', { a: known, b: items.length })}</p>
        <div className="wd-fc__btns">
          {again.length > 0 && (
            <Button
              icon="refresh"
              onClick={() => {
                setI(0);
                setKnown(0);
                setFlipped(false);
                setItems(shuffle(again));
                setAgain([]);
              }}
            >
              {t('Practise the {n} I missed', { n: again.length })}
            </Button>
          )}
          <Button kind="secondary" onClick={onClose}>
            {t('Back to words')}
          </Button>
        </div>
      </div>
    );
  }

  function next(ok) {
    if (ok) {
      setKnown((n) => n + 1);
      onKnown(x);
    } else setAgain((a) => [...a, x]);
    setFlipped(false);
    setI(i + 1);
  }

  return (
    <div className="wd-fc sp-card">
      <div className="wd-fc__top">
        <p className="wd-fc__kicker">
          {t('Flashcards')} · {i + 1} / {items.length}
        </p>
        <IconButton icon="close" label={t('Close')} onClick={onClose} />
      </div>
      <button
        type="button"
        className={`wd-fc__card ${flipped ? 'is-flipped' : ''}`}
        onClick={() => {
          sfx('flip');
          setFlipped(!flipped);
        }}
        aria-label={flipped ? t('Show the word') : t('Show the meaning')}
      >
        {!flipped ? (
          <>
            <span className="wd-fc__word">{x.text}</span>
            {x.pos && <span className="wd-muted">{t(x.pos)}</span>}
            <span className="wd-fc__hint">{t('Tap to see the meaning')}</span>
          </>
        ) : (
          <>
            <span className="wd-fc__meaning">{x.meaning || x.text}</span>
            {x.example && <span className="wd-fc__ex">“{x.example}”</span>}
          </>
        )}
      </button>
      <div className="wd-fc__btns">
        <IconButton icon="speaker" label={t('Listen')} size={48} onClick={() => speak(x.text)} />
        <Button kind="secondary" onClick={() => next(false)}>
          {t('Not yet')}
        </Button>
        <Button icon="check" onClick={() => next(true)}>
          {t('I know it')}
        </Button>
      </div>
    </div>
  );
}
