// 15 · AI coach chat: saved chats on the left, the chat on the right.
// The coach "knows your answers, scores and mistakes" because the first question of each chat
// quietly carries a short summary of them (and of the answer the chat is about, if any).
import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useT } from '../../../i18n/index.js';
import { aiEnabled, api } from '../../../shared/lib/api.js';
import { useApp } from '../../../app/state.jsx';
import { listenOnce, recognitionSupported, speak, stopSpeaking } from '../../../shared/lib/speech.js';
import { sfx } from '../../../shared/lib/sound.js';
import { Formatted } from '../../../shared/components/CoachChat.jsx';
import { Button, IconButton } from '../ui/controls.jsx';
import SpIcon from '../ui/Icon.jsx';
import { ChatAnswerCard, ChatBubble, ChatComposer } from '../ui/ai.jsx';
import { useRecordingUrl } from '../components/AnswerReview.jsx';
import { answerScore, groupScore } from '../lib/results.js';
import { levelFor } from '../lib/scale.js';
import { loadThreads, newThread, saveThreads, threadGroup, threadTitle } from '../lib/coachThreads.js';
import './coach.css';

const PART_NAMES = { '1.1': 'Part 1.1', '1.2': 'Part 1.2', 2: 'Part 2', 3: 'Part 3' };
const clock = (s) => {
  const v = Math.max(0, Math.round(s || 0));
  return `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`;
};
// Local demo only (no AI there): `localStorage.zp_fake_ai = 1` gives made-up answers to check the screen.
const FAKE_AI = import.meta.env.DEV && !aiEnabled && typeof localStorage !== 'undefined' && localStorage.getItem('zp_fake_ai') === '1';
const canChat = aiEnabled || FAKE_AI;

/** What the coach should know about the student (kept short: the server reads 800 characters). */
function aboutMe(attempts) {
  const marked = attempts.filter((a) => answerScore(a.scores) != null).slice(0, 40);
  if (!marked.length) return '';
  const avg = groupScore(marked);
  const byPart = Object.keys(PART_NAMES)
    .map((p) => [p, groupScore(marked.filter((a) => String(a.part) === p))])
    .filter(([, s]) => s != null)
    .sort((a, b) => a[1] - b[1]);
  const mistakes = marked
    .flatMap((a) => a.feedback?.corrections || [])
    .slice(0, 4)
    .map((c) => `${c.original} → ${c.better}`);
  return [
    `My average is ${avg}/75 (${levelFor(avg) === 'below' ? 'below B1' : levelFor(avg)}).`,
    byPart.length > 1 ? `Weakest part: ${PART_NAMES[byPart[0][0]]} (${byPart[0][1]}/75).` : '',
    mistakes.length ? `Recent mistakes: ${mistakes.join('; ')}.` : '',
  ]
    .filter(Boolean)
    .join(' ');
}

/** The answer a chat is about, in a few lines. */
function aboutAnswer(a) {
  if (!a) return '';
  const s = answerScore(a.scores);
  const sc = a.scores;
  const marks = sc ? ` (fluency ${sc.fluency}, vocabulary ${sc.vocabulary}, grammar ${sc.grammar}, task ${sc.task} out of 10)` : '';
  const said = (a.transcript || '').replace(/\s+/g, ' ').trim().slice(0, 260);
  const fixes = (a.feedback?.corrections || []).slice(0, 3).map((c) => `${c.original} → ${c.better}`);
  return [
    `My answer to ${PART_NAMES[a.part] || 'a question'}: "${a.question_text}".`,
    s != null ? `Score ${s}/75${marks}.` : '',
    said ? `I said: "${said}"` : '',
    fixes.length ? `Mistakes: ${fixes.join('; ')}.` : '',
  ]
    .filter(Boolean)
    .join(' ');
}

/** Splits "Try saying: “…”" out of an AI answer so it can get its own box with a Listen button. */
function splitTry(text) {
  const m = text.match(/(?:^|\n)\s*\**\s*(?:try saying|say it like this|you can say)\s*:?\**\s*[“"](.+?)[”"]\s*\.?\s*(?:\n|$)/i);
  if (!m) return { body: text, say: '' };
  return { body: text.replace(m[0], '\n').trim(), say: m[1].trim() };
}

function fakeReply(q) {
  return `Good question! Here is what I would change:\n\n1. **we goes → we go**: with "we", the verb has no -s.\n2. Two fillers: "umm" and "like". Try **"Well, …"** instead.\n3. Add an example with details.\n\nTry saying: "On Saturday mornings we go to the bazaar, and my father cooks plov."\n\n(You asked: ${q.slice(0, 60)})`;
}

export default function Coach() {
  const t = useT();
  const { user, attempts = [] } = useApp() || {};
  const location = useLocation();
  const navigate = useNavigate();
  const uid = user?.id;
  const [threads, setThreads] = useState(() => loadThreads(uid));
  const [currentId, setCurrentId] = useState(() => threads[0]?.id || null);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [listening, setListening] = useState(false);
  const [talk, setTalk] = useState(false);
  const [listOpen, setListOpen] = useState(false); // phones: the chat list is a drawer
  const listRef = useRef(null);
  const listenRef = useRef(null);
  const talkRef = useRef(false);
  talkRef.current = talk;
  // Latest chats for code that runs later (talk mode sends after the answer was read aloud).
  const threadsRef = useRef(threads);
  threadsRef.current = threads;
  const currentRef = useRef(currentId);
  currentRef.current = currentId;

  const current = threads.find((x) => x.id === currentId) || null;
  const messages = current?.messages || [];
  const attached = messages.find((m) => m.attemptId)?.attemptId;
  const attempt = attached ? attempts.find((a) => a.id === attached) : null;

  useEffect(() => saveThreads(uid, threads), [uid, threads]);
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages.length, busy, currentId]);
  useEffect(
    () => () => {
      stopSpeaking();
      listenRef.current?.stop();
    },
    [],
  );

  // Arrived from a result: a new chat about that answer, with the question ready to send.
  useEffect(() => {
    const st = location.state;
    if (!st || (!st.text && !st.attemptId)) return;
    const th = newThread();
    if (st.attemptId) th.pending = st.attemptId;
    th.title = st.title || '';
    setThreads((list) => [th, ...list]);
    setCurrentId(th.id);
    setInput(st.text || '');
    navigate(location.pathname, { replace: true, state: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.state]);

  const pendingAttempt = current?.pending ? attempts.find((a) => a.id === current.pending) : null;

  function update(id, fn) {
    setThreads((list) => {
      const i = list.findIndex((x) => x.id === id);
      if (i < 0) return list;
      const th = { ...fn(list[i]), updated: Date.now() };
      return [th, ...list.slice(0, i), ...list.slice(i + 1)];
    });
  }

  function startNew() {
    stopTalk();
    const empty = threads.find((x) => !x.messages.length && !x.pending);
    if (empty) setCurrentId(empty.id);
    else {
      const th = newThread();
      setThreads((list) => [th, ...list]);
      setCurrentId(th.id);
    }
    setInput('');
    setError('');
    setListOpen(false);
  }

  async function send(text) {
    const q = text.trim();
    if (!q || busy || !canChat) return;
    setError('');
    setInput('');
    let id = currentRef.current;
    let th = threadsRef.current.find((x) => x.id === id) || null;
    if (!th) {
      th = newThread();
      id = th.id;
      setThreads((list) => [th, ...list]);
      setCurrentId(id);
      currentRef.current = id;
    }
    const first = !th.messages.length;
    const userMsg = { role: 'user', text: q };
    if (first && th.pending) userMsg.attemptId = th.pending;
    const sent = [...th.messages, userMsg];
    const pa = first && th.pending ? attempts.find((a) => a.id === th.pending) : null;
    const title =
      th.title ||
      (pa ? `${t(PART_NAMES[pa.part] || 'Part 1.1')} · ${threadTitle(pa.question_text, 28)}` : threadTitle(q));
    update(id, (x) => ({ ...x, title, pending: undefined, messages: sent }));
    setBusy(true);

    // What the server gets: the chat, with what the coach should know added to the first question.
    const context = [aboutMe(attempts), aboutAnswer(pa || attempt)].filter(Boolean).join(' ');
    const forServer = sent.map((m, i) => ({
      role: m.role,
      text: i === 0 && context ? `${`[${context}]`.slice(0, 800 - m.text.length - 2)}\n\n${m.text}` : m.text,
    }));

    let started = false;
    const show = (reply) => {
      if (!started) {
        started = true;
        setBusy(false);
        update(id, (x) => ({ ...x, messages: [...x.messages, { role: 'model', text: reply }] }));
      } else update(id, (x) => ({ ...x, messages: [...x.messages.slice(0, -1), { role: 'model', text: reply }] }));
    };
    try {
      let reply;
      if (FAKE_AI) {
        await new Promise((r) => setTimeout(r, 900));
        reply = fakeReply(q);
      } else reply = await api.chat(forServer, show, 'speaking');
      show(reply);
      sfx('pop');
      // Talk mode: read the answer aloud, then listen for the next question.
      if (talkRef.current) {
        await speak(reply.replace(/\*\*/g, '').replace(/^\s*\d+[.)]\s*/gm, ''));
        if (talkRef.current) listen(true);
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  // Speak instead of typing. In talk mode the words are sent straight away.
  async function listen(autoSend = false) {
    if (listening) {
      listenRef.current?.stop();
      return;
    }
    stopSpeaking();
    setError('');
    setListening(true);
    const l = listenOnce({ timeoutMs: 12000 });
    listenRef.current = l;
    try {
      const heard = (await l.result)[0] || '';
      if (heard && (autoSend || talkRef.current)) send(heard);
      else if (heard) setInput((v) => (v ? `${v} ${heard}` : heard));
      else if (talkRef.current) setTalk(false);
    } catch (e) {
      setError(e.message);
      setTalk(false);
    } finally {
      setListening(false);
      listenRef.current = null;
    }
  }

  function stopTalk() {
    setTalk(false);
    stopSpeaking();
    listenRef.current?.stop();
  }

  function remove(id) {
    setThreads((list) => list.filter((x) => x.id !== id));
    if (id === currentId) setCurrentId(null);
  }

  const groups = useMemo(() => {
    const g = { today: [], week: [], older: [] };
    for (const th of threads) if (th.messages.length || th.pending) g[threadGroup(th.updated)].push(th);
    return g;
  }, [threads]);

  const chips = attempt || pendingAttempt
    ? [t('Why did I lose points?'), t('Make my answer C1'), t('Give me 3 similar questions'), t('Make me a 7-day plan')]
    : [t('How do I start a Part 3 answer?'), t('How do I stop saying “umm”?'), t('Give me 3 Part 1.1 questions'), t('Make me a 7-day plan')];

  return (
    <div className="co">
      <aside className={`co-side sp-card ${listOpen ? 'is-open' : ''}`}>
        <IconButton icon="close" label={t('Close')} size={40} className="co-close" onClick={() => setListOpen(false)} />
        <Button icon="plus" className="co-new" onClick={startNew}>
          {t('New chat')}
        </Button>
        <nav className="co-list" aria-label={t('My chats')}>
          {[
            ['today', 'Today'],
            ['week', 'This week'],
            ['older', 'Earlier'],
          ].map(([k, label]) =>
            groups[k].length ? (
              <div key={k} className="co-group">
                <h2>{t(label)}</h2>
                {groups[k].map((th) => (
                  <div key={th.id} className={`co-item ${th.id === currentId ? 'is-on' : ''}`}>
                    <button
                      type="button"
                      className="co-item__open"
                      aria-current={th.id === currentId || undefined}
                      onClick={() => {
                        stopTalk();
                        setCurrentId(th.id);
                        setListOpen(false);
                        setError('');
                      }}
                    >
                      {th.title || t('New chat')}
                    </button>
                    <IconButton icon="close" label={t('Delete this chat')} size={30} kind="ghost" className="co-item__del" onClick={() => remove(th.id)} />
                  </div>
                ))}
              </div>
            ) : null,
          )}
          {!threads.some((x) => x.messages.length) && <p className="co-empty">{t('Your chats will be saved here.')}</p>}
        </nav>
        {recognitionSupported() && canChat && (
          <div className={`co-talk ${talk ? 'is-on' : ''}`}>
            <h2>{t('Talk mode')}</h2>
            <p>{t('Ask with your voice and hear the answers. Good speaking practice!')}</p>
            {talk ? (
              <Button kind="secondary" icon="stop" onClick={stopTalk}>
                {t('Stop talking')}
              </Button>
            ) : (
              <Button
                kind="voice"
                icon="mic"
                onClick={() => {
                  setTalk(true);
                  talkRef.current = true;
                  setListOpen(false);
                  listen(true);
                }}
              >
                {t('Start talking')}
              </Button>
            )}
          </div>
        )}
      </aside>

      <section className="co-chat sp-card">
        <header className="co-head">
          <IconButton icon="more" label={t('My chats')} className="co-head__list" onClick={() => setListOpen(!listOpen)} aria-expanded={listOpen} />
          <span className="co-head__icon" aria-hidden="true">
            <SpIcon name="sparkle" size={22} />
          </span>
          <div>
            <h1 className="sp-h4">{t('AI coach')}</h1>
            <p>{t('Knows your answers, scores and mistakes')}</p>
          </div>
        </header>

        <div className="co-msgs" ref={listRef} aria-live="polite">
          {!messages.length && (
            <div className="co-hello">
              {pendingAttempt ? (
                <>
                  <p>{t('Ask anything about this answer:')}</p>
                  <AttachedAnswer a={pendingAttempt} />
                </>
              ) : (
                <>
                  <span className="co-hello__icon" aria-hidden="true">
                    <SpIcon name="sparkle" size={30} />
                  </span>
                  <h2 className="sp-h3">{t('Hi! What shall we work on today?')}</h2>
                  <p>{t('Ask about the exam, a word, your mistakes or a plan. You can also speak instead of typing.')}</p>
                </>
              )}
            </div>
          )}
          {messages.map((m, i) => {
            if (m.role === 'user') {
              const a = m.attemptId && attempts.find((x) => x.id === m.attemptId);
              return (
                <div key={i} className="co-user">
                  {a && <AttachedAnswer a={a} />}
                  <ChatBubble from="user">{m.text}</ChatBubble>
                </div>
              );
            }
            const { body, say } = splitTry(m.text);
            return (
              <ChatBubble key={i} from="ai">
                <div className="co-ai">
                  <Formatted text={body} />
                  {say && (
                    <div className="co-try">
                      <p>
                        {t('Try saying:')} “{say}”
                      </p>
                      <Button kind="voice" icon="speaker" onClick={() => speak(say)}>
                        {t('Hear it')}
                      </Button>
                    </div>
                  )}
                  <button type="button" className="co-ai__listen" onClick={() => speak(m.text.replace(/\*\*/g, ''))}>
                    <SpIcon name="speaker" size={14} /> {t('Listen')}
                  </button>
                </div>
              </ChatBubble>
            );
          })}
          {busy && <ChatBubble typing note={t('The coach is writing…')} />}
          {listening && (
            <p className="co-listening" role="status">
              <span className="co-listening__dot" /> {t('Listening… speak now')}
            </p>
          )}
        </div>

        {error && <p className="notice notice--warn co-error">{error}</p>}
        {!canChat && <p className="notice co-error">{t('The AI coach is switched off here.')}</p>}

        <div className="co-compose">
          <ChatComposer
            chips={messages.length < 2 ? chips : []}
            value={input}
            onChange={setInput}
            onSend={send}
            onMic={recognitionSupported() ? () => listen(false) : undefined}
            micOn={listening}
            disabled={busy || !canChat}
            placeholder={t('Ask anything, or press the mic and just speak…')}
          />
        </div>
      </section>
    </div>
  );
}

function AttachedAnswer({ a }) {
  const t = useT();
  const url = useRecordingUrl(a, true);
  const audio = useRef(null);
  const s = answerScore(a.scores);
  return (
    <ChatAnswerCard
      meta={`${t(PART_NAMES[a.part] || 'Part 1.1')} · ${clock(a.duration_sec)}`}
      question={a.question_text}
      score={s}
      max={75}
      onPlay={() => {
        if (!url) return;
        if (!audio.current) audio.current = new Audio(url);
        if (audio.current.paused) audio.current.play().catch(() => {});
        else audio.current.pause();
      }}
    />
  );
}
