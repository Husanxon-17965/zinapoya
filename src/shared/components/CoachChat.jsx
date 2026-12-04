import { useEffect, useRef, useState } from 'react';
import { api } from '../lib/api.js';
import { sfx } from '../lib/sound.js';
import { speak } from '../lib/speech.js';

// The coach follows the section the student is in: Writing questions in Writing, Speaking in Speaking.
// Each section keeps its own chat for this browser tab.
const TOPICS = {
  speaking: {
    key: 'su_coach_chat',
    greeting: 'Hi! I’m your Zinapoya Coach 🎤 Ask me anything about the speaking exam: useful phrases, idioms, timing or how to improve your answers.',
    quick: ['How do I start a Part 3 answer?', 'Explain “burn the midnight oil”', 'Give me tips for Part 1.1', 'Ask me a Part 2 question'],
    sub: 'Speaking exam & English questions',
    placeholder: 'Ask about the speaking exam…',
  },
  writing: {
    key: 'zp_coach_writing',
    greeting: 'Hi! I’m your Zinapoya Writing Coach ✍️ Ask me about emails, essays, grammar, linking words or how to get a higher band.',
    quick: ['How do I start a formal email?', 'Give me 5 linkers for Part 2', 'Is “I wanna” OK in Task 1.1?', 'Check this sentence for me'],
    sub: 'Writing exam & English questions',
    placeholder: 'Ask about the writing exam…',
  },
};

function load(cfg) {
  const first = { role: 'model', text: cfg.greeting };
  try {
    return JSON.parse(sessionStorage.getItem(cfg.key)) || [first];
  } catch {
    return [first];
  }
}

const bold = (line) => line.split(/(\*\*[^*]+\*\*)/g).map((part, j) => (part.startsWith('**') && part.endsWith('**') ? <b key={j}>{part.slice(2, -2)}</b> : part));

// Turn **bold**, "- " bullets, "1." lists, ### headings and line breaks into simple formatting.
export function Formatted({ text }) {
  return text
    .split('\n')
    .filter((line, i, all) => line.trim() || (i > 0 && all[i - 1].trim()))
    .map((raw, i) => {
      const line = raw.trimEnd();
      if (!line.trim()) return <div key={i} className="bubble__gap" />;
      const bullet = line.match(/^\s*[-*•]\s+(.*)$/);
      if (bullet) return <p key={i} className="bubble__li">• {bold(bullet[1])}</p>;
      const num = line.match(/^\s*(\d+)[.)]\s+(.*)$/);
      if (num) return <p key={i} className="bubble__li">{num[1]}. {bold(num[2])}</p>;
      const head = line.match(/^\s*#{1,4}\s+(.*)$/);
      if (head) return <p key={i}><b>{head[1].replace(/\*\*/g, '')}</b></p>;
      return <p key={i}>{bold(line)}</p>;
    });
}

export default function CoachChat({ topic = 'speaking' }) {
  // A new chat per topic: Layout remounts it through the key below.
  return <Chat key={topic} topic={TOPICS[topic] ? topic : 'speaking'} />;
}

function Chat({ topic }) {
  const cfg = TOPICS[topic];
  const GREETING = { role: 'model', text: cfg.greeting };
  const QUICK = cfg.quick;
  const KEY = cfg.key;
  const [open, setOpen] = useState(false);
  // The Speaking tab bar's "AI coach" tab opens this panel (event from features/speaking/ui/SpeakingNav.jsx).
  useEffect(() => {
    // detail.text: a question to put in the box (e.g. from a results screen), ready to send.
    const show = (e) => {
      setOpen(true);
      if (e?.detail?.text) setInput(e.detail.text);
    };
    window.addEventListener('zp-open-coach', show);
    return () => window.removeEventListener('zp-open-coach', show);
  }, []);
  const [messages, setMessages] = useState(() => load(cfg));
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const listRef = useRef(null);

  useEffect(() => {
    try {
      sessionStorage.setItem(KEY, JSON.stringify(messages.slice(-30)));
    } catch {
      /* ignore */
    }
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, open, busy]);

  async function send(text) {
    const q = text.trim();
    if (!q || busy) return;
    setError('');
    setInput('');
    const next = [...messages, { role: 'user', text: q }];
    setMessages(next);
    setBusy(true);
    let started = false;
    try {
      // The greeting is local only; send the real conversation. The answer appears word by word.
      const reply = await api.chat(
        next.filter((m) => m.text !== GREETING.text),
        (text) => {
          if (!started) {
            started = true;
            setBusy(false);
            setMessages((m) => [...m, { role: 'model', text }]);
          } else setMessages((m) => [...m.slice(0, -1), { role: 'model', text }]);
        },
        topic,
      );
      if (started) setMessages((m) => [...m.slice(0, -1), { role: 'model', text: reply }]);
      else setMessages((m) => [...m, { role: 'model', text: reply }]);
      sfx('pop');
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button
        className={`coach-fab ${open ? 'coach-fab--open' : ''}`}
        onClick={() => {
          sfx('click');
          setOpen(!open);
        }}
        aria-label={open ? 'Close coach chat' : 'Ask the coach'}
      >
        {open ? '✕' : '💬'}
        {!open && <span className="coach-fab__label">Ask the coach</span>}
      </button>

      {open && (
        <div className="coach" role="dialog" aria-label="Zinapoya Coach">
          <header className="coach__head">
            <span className="coach__avatar">{topic === 'writing' ? '✍️' : '🎓'}</span>
            <div>
              <strong>{topic === 'writing' ? 'Writing Coach' : 'Speaking Coach'}</strong>
              <small>{cfg.sub}</small>
            </div>
            <button
              className="icon-btn coach__clear"
              title="Start a new chat"
              onClick={() => {
                setMessages([GREETING]);
                setError('');
              }}
            >
              🗑️
            </button>
          </header>

          <div className="coach__list" ref={listRef}>
            {messages.map((m, i) => (
              <div key={i} className={`bubble bubble--${m.role}`}>
                <Formatted text={m.text} />
                {m.role === 'model' && i > 0 && (
                  <button className="icon-btn bubble__speak" title="Listen" onClick={() => speak(m.text.replace(/\*\*/g, ''))}>
                    🔊
                  </button>
                )}
              </div>
            ))}
            {busy && (
              <div className="bubble bubble--model bubble--typing">
                <span />
                <span />
                <span />
              </div>
            )}
            {messages.length <= 1 && (
              <div className="coach__quick">
                {QUICK.map((q) => (
                  <button key={q} className="filter" onClick={() => send(q)}>
                    {q}
                  </button>
                ))}
              </div>
            )}
          </div>

          {error && <p className="notice notice--warn coach__error">{error}</p>}

          <form
            className="coach__form"
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
          >
            <input value={input} maxLength={500} placeholder={cfg.placeholder} onChange={(e) => setInput(e.target.value)} />
            <button className="btn btn--small" disabled={busy || !input.trim()}>
              Send
            </button>
          </form>
        </div>
      )}
    </>
  );
}
