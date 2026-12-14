// S17 Ask the coach: the site's real AI coach (api.chat, server mode "chat") in the new design.
// It knows the student's level, goal and last answers (lib/coach.js aboutMe). Start chips: explain my last
// feedback · practise with me · talk mode (speak and listen) · plan my week. Chats are kept in this
// browser per student and shared with the old coach page (speaking/lib/coachThreads.js).
// "Ask about this answer…" under any AI feedback opens here with that question (location.state).
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useT } from '../../../../i18n/index.js';
import { useApp } from '../../../../app/state.jsx';
import { aiEnabled, api } from '../../../../shared/lib/api.js';
import { listenOnce, recognitionSupported, speak, stopSpeaking } from '../../../../shared/lib/speech.js';
import { Formatted } from '../../../../shared/components/CoachChat.jsx';
import { loadThreads, newThread, saveThreads, threadGroup, threadTitle } from '../../../speaking/lib/coachThreads.js';
import { answerScore } from '../../../speaking/lib/results.js';
import { STARTS, aboutAnswer, aboutMe, forServer, splitTry } from '../../lib/coach.js';
import { weeksUntil } from '../../lib/levels.js';
import { useStair } from '../../lib/store.js';
import { ZS_PATHS } from '../../routes.js';
import ZIcon from '../../ui/Icon.jsx';
import './coach.css';

// Local demo only (no AI there): `localStorage.zp_fake_ai = 1` gives a made-up answer to check the screen.
const FAKE_AI = import.meta.env.DEV && !aiEnabled && typeof localStorage !== 'undefined' && localStorage.getItem('zp_fake_ai') === '1';
const canChat = aiEnabled || FAKE_AI;
const fakeReply = (q) =>
  `Good question! Here is what I would change:\n\n1. **we goes → we go**: with "we", the verb has no -s.\n2. Two fillers: "umm" and "like". Try **"Well, …"** instead.\n\nTry saying: "On Saturday mornings we go to the bazaar."\n\n(You asked: ${q.slice(0, 60)})`;

function CoachReply({ text }) {
  const t = useT();
  const { body, say } = splitTry(text);
  return (
    <div className="zs-coach__reply">
      <div className="zs-coach__text">
        <Formatted text={body} />
      </div>
      {say && (
        <div className="zs-coach__say">
          <span className="zs-label">{t('Try saying')}</span>
          <p lang="en">“{say}”</p>
          <button type="button" className="zs-btn zs-btn--secondary" onClick={() => speak(say, { rate: 0.9 })}>
            <ZIcon name="speaker" size={16} />
            {t('Listen')}
          </button>
        </div>
      )}
    </div>
  );
}

export default function Coach() {
  const t = useT();
  const location = useLocation();
  const navigate = useNavigate();
  const { user: account, attempts } = useApp();
  const { user, summary } = useStair();
  const uid = account?.id;
  const [threads, setThreads] = useState(() => loadThreads(uid));
  const [currentId, setCurrentId] = useState(null);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [history, setHistory] = useState(false);
  const [talk, setTalk] = useState(false);
  const [listening, setListening] = useState(false);
  const threadsRef = useRef(threads);
  threadsRef.current = threads;
  const talkRef = useRef(false);
  talkRef.current = talk;
  const listenRef = useRef(null);
  const endRef = useRef(null);
  const started = useRef(false);

  // Another student signed in on this browser: their own chats. (Not on every mount: that would
  // wipe a chat that was just started but not saved yet.)
  const loadedFor = useRef(uid);
  useEffect(() => {
    if (loadedFor.current === uid) return;
    loadedFor.current = uid;
    setThreads(loadThreads(uid));
    setCurrentId(null);
  }, [uid]);
  useEffect(() => {
    saveThreads(uid, threads);
  }, [uid, threads]);
  useEffect(() => () => {
    stopSpeaking();
    listenRef.current?.stop();
  }, []);

  const current = threads.find((x) => x.id === currentId) || null;
  const messages = current?.messages || [];
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end', behavior: 'smooth' });
  }, [messages.length, busy]);

  const marked = useMemo(() => [...(attempts || [])].filter((a) => answerScore(a.scores) != null).sort((a, b) => (a.created_at < b.created_at ? 1 : -1)), [attempts]);
  const info = {
    lastMarked: marked[0] || null,
    weeks: weeksUntil(user.examDate),
    minutesPerDay: user.minutesPerDay,
    step: summary.current?.n,
    total: summary.total,
    passed: summary.passed,
  };
  const me = aboutMe(marked, { level: user.level, goal: user.goal, weeks: info.weeks });

  function update(id, fn) {
    setThreads((list) => {
      const next = list.map((x) => (x.id === id ? { ...fn(x), updated: Date.now() } : x));
      return next.sort((a, b) => b.updated - a.updated);
    });
  }

  /** Send a question. about = an answer (attempt) this chat is about; fresh = always start a new chat. */
  async function send(text, { about = null, fresh = false } = {}) {
    const q = text.trim();
    if (!q || busy || !canChat) return;
    setError('');
    setInput('');
    let th = !fresh && threadsRef.current.find((x) => x.id === currentId);
    if (!th) {
      th = { ...newThread(), about: about ? { part: about.part, question_text: about.question_text, scores: about.scores, transcript: about.transcript, feedback: { corrections: about.feedback?.corrections || [] } } : null };
      setThreads((list) => [th, ...list]);
      setCurrentId(th.id);
    }
    const id = th.id;
    const sent = [...th.messages, { role: 'user', text: q }];
    update(id, (x) => ({ ...x, title: x.title || threadTitle(about ? about.question_text : q), messages: sent }));
    setBusy(true);
    const context = [me, aboutAnswer(th.about || about)].filter(Boolean).join(' ');

    let shown = false;
    const show = (reply) => {
      if (!shown) {
        shown = true;
        setBusy(false);
        update(id, (x) => ({ ...x, messages: [...x.messages, { role: 'model', text: reply }] }));
      } else update(id, (x) => ({ ...x, messages: [...x.messages.slice(0, -1), { role: 'model', text: reply }] }));
    };
    try {
      let reply;
      if (FAKE_AI) {
        await new Promise((r) => setTimeout(r, 600));
        reply = fakeReply(q);
      } else reply = await api.chat(forServer(sent, context), show, 'speaking');
      show(reply);
      if (talkRef.current) {
        await speak(reply.replace(/\*\*/g, '').replace(/^\s*\d+[.)]\s*/gm, ''));
        if (talkRef.current) listen(true);
      }
    } catch (e) {
      setError(e.message);
      setTalk(false);
      if (!shown) update(id, (x) => ({ ...x, messages: x.messages.slice(0, -1) }));
    } finally {
      setBusy(false);
    }
  }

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

  function start(s) {
    if (s.id === 'talk') {
      if (!recognitionSupported()) {
        setError(t('This browser cannot listen to speech. Please use Chrome, Edge or Safari.'));
        return;
      }
      setTalk(true);
      talkRef.current = true;
      listen(true);
      return;
    }
    send(t(s.message(info)), { about: s.about?.(info) || null, fresh: true });
  }

  // Opened from "Ask about this answer…" under feedback: ask straight away, in a new chat.
  useEffect(() => {
    const st = location.state;
    if (started.current || !st?.text || !account || !canChat) return;
    started.current = true;
    const about = st.question ? marked.find((a) => a.question_text === st.question) || { question_text: st.question, part: '' } : null;
    send(st.text, { about, fresh: true });
    navigate(location.pathname, { replace: true, state: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.state, account]);

  if (!account) {
    return (
      <div className="zs-page zs-coach">
        <h1 className="zs-title">{t('Coach')}</h1>
        <div className="zs-card zs-coach__gate">
          <p>{t('Log in to talk to your coach. It knows your level and your answers, so the advice is about you.')}</p>
          <Link to={`/login?next=${encodeURIComponent(ZS_PATHS.coach)}`} className="zs-btn zs-btn--primary">
            {t('Log in')}
          </Link>
        </div>
      </div>
    );
  }

  const groups = ['today', 'week', 'older'].map((g) => [g, threads.filter((x) => x.messages.length && threadGroup(x.updated) === g)]).filter(([, l]) => l.length);

  return (
    <div className="zs-page zs-coach">
      <div className="zs-coach__head">
        <span className="zs-coach__spark" aria-hidden="true">
          ✦
        </span>
        <div className="zs-coach__headtext">
          <h1>{t('Coach')}</h1>
          <p className="zs-muted">{t('Knows your level ({l}), your goal ({g}) and your last answers', { l: user.level, g: user.goal })}</p>
        </div>
        <div className="zs-coach__headbtns">
          <button type="button" className="zs-btn zs-btn--secondary" aria-expanded={history} onClick={() => setHistory((h) => !h)}>
            {t('History')}
          </button>
          <button
            type="button"
            className="zs-btn zs-btn--secondary"
            onClick={() => {
              setCurrentId(null);
              setHistory(false);
              setTalk(false);
              stopSpeaking();
            }}
          >
            {t('New chat')}
          </button>
        </div>
      </div>

      {!canChat && <p className="zs-sample">{t('The coach answers on the live site. AI is switched off on this copy of the site.')}</p>}

      {history && (
        <nav className="zs-card zs-coach__history" aria-label={t('Earlier chats')}>
          {!groups.length && <p className="zs-muted">{t('No earlier chats yet.')}</p>}
          {groups.map(([g, list]) => (
            <div key={g}>
              <span className="zs-label">{g === 'today' ? t('Today') : g === 'week' ? t('This week') : t('Older')}</span>
              {list.map((x) => (
                <button
                  key={x.id}
                  type="button"
                  className="zs-coach__thread"
                  aria-current={x.id === currentId}
                  onClick={() => {
                    setCurrentId(x.id);
                    setHistory(false);
                  }}
                >
                  {x.title || t('Chat')}
                </button>
              ))}
            </div>
          ))}
        </nav>
      )}

      {!messages.length && (
        <div className="zs-coach__starts">
          {STARTS.map((s) => {
            const off = !canChat || busy || (s.needs && !s.needs(info));
            return (
              <button key={s.id} type="button" className={`zs-coach__start ${s.id === 'talk' && talk ? 'is-on' : ''}`} onClick={() => start(s)} disabled={off}>
                <b>{t(s.title)}</b>
                <span className="zs-muted">{s.needs && !s.needs(info) ? t('After your first marked answer') : t(s.line)}</span>
              </button>
            );
          })}
        </div>
      )}

      <section className="zs-coach__chat" aria-label={t('Conversation')} aria-live="polite">
        {current?.about?.question_text && (
          <p className="zs-coach__about">
            {t('About your answer:')} <b>{current.about.question_text}</b>
          </p>
        )}
        {messages.map((m, i) =>
          m.role === 'user' ? (
            <div key={i} className="zs-coach__me">
              {m.text}
            </div>
          ) : (
            <CoachReply key={i} text={m.text} />
          ),
        )}
        {busy && (
          <div className="zs-coach__typing" role="status">
            <span aria-hidden="true" />
            <span aria-hidden="true" />
            <span aria-hidden="true" />
            <span className="zs-sr">{t('The coach is writing…')}</span>
          </div>
        )}
        {error && (
          <p className="zs-coach__error" role="alert">
            {error}
          </p>
        )}
        <div ref={endRef} />
      </section>

      {talk && (
        <div className="zs-coach__talk" role="status">
          <span className={`zs-coach__mic ${listening ? 'is-on' : ''}`} aria-hidden="true">
            <ZIcon name="mic" size={18} />
          </span>
          <span>{listening ? t('Listening… speak now') : busy ? t('The coach is answering…') : t('Talk mode is on')}</span>
          <button
            type="button"
            className="zs-btn zs-btn--secondary"
            onClick={() => {
              setTalk(false);
              stopSpeaking();
              listenRef.current?.stop();
            }}
          >
            {t('Stop talk mode')}
          </button>
        </div>
      )}

      <form
        className="zs-coach__compose"
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        <input aria-label={t('Message the coach')} placeholder={t('Ask anything about the exam or your answers…')} value={input} onChange={(e) => setInput(e.target.value)} disabled={!canChat} />
        {recognitionSupported() && (
          <button type="button" className={`zs-ibtn zs-coach__voice ${listening ? 'is-on' : ''}`} aria-label={listening ? t('Stop listening') : t('Talk with your voice')} onClick={() => listen(false)} disabled={!canChat || busy}>
            <ZIcon name="mic" size={18} />
          </button>
        )}
        <button type="submit" className="zs-ibtn zs-coach__send" aria-label={t('Send')} disabled={!canChat || busy || !input.trim()}>
          <ZIcon name="arrow" size={18} stroke={2.2} />
        </button>
      </form>
    </div>
  );
}
