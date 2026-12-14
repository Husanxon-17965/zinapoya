// One quick spoken answer for the games: the browser's live recognition shows the words as they come,
// and "Type instead" always works (and is the only way in browsers that cannot listen).
//   const a = useSpokenAnswer();  a.listen() when the question starts · a.stop() → the answer text
//   a.listenAfter(speak(question)): start listening only when the question has been read aloud, so the
//   microphone never picks up the app's own voice as the student's answer (speakers, no headphones).
// The latest text is kept in refs, so a timer that fires later still reads what was said or typed.
import { useEffect, useRef, useState } from 'react';
import { listenLive, recognitionSupported } from '../../../shared/lib/speech.js';

export function useSpokenAnswer() {
  const canListen = recognitionSupported();
  const [typing, setTypingState] = useState(!canListen);
  const [heard, setHeard] = useState('');
  const [typed, setTypedState] = useState('');
  const [micError, setMicError] = useState('');
  const live = useRef(null);
  const heardRef = useRef('');
  const typedRef = useRef('');
  const typingRef = useRef(!canListen);
  const turn = useRef(0); // each question is a new turn; a late "start listening" from an old turn is ignored
  const since = useRef(0); // when answer time began (Infinity while the question is read aloud)
  const [reading, setReading] = useState(false);

  useEffect(() => () => live.current?.stop(), []);

  const setTyped = (v) => {
    typedRef.current = v;
    setTypedState(v);
  };
  const setTyping = (on) => {
    typingRef.current = on;
    setTypingState(on);
  };

  /** A new question: clear the last answer and start listening (unless typing). */
  function listen() {
    turn.current += 1;
    since.current = Date.now();
    setReading(false);
    live.current?.stop();
    live.current = null;
    heardRef.current = '';
    setHeard('');
    setTyped('');
    setMicError('');
    if (typingRef.current || !canListen) return;
    live.current = listenLive({
      onText: (finals, interim) => {
        heardRef.current = `${finals} ${interim}`.trim();
        setHeard(heardRef.current);
      },
      onError: (msg) => {
        setMicError(msg);
        setTyping(true);
      },
    });
  }

  /** Clear the last answer now, and start listening once `reading` (e.g. speak(question)) has finished. */
  function listenAfter(reading) {
    listen(); // clears the box; in typing mode this is all
    live.current?.stop(); // …but do not listen while the question is being read
    live.current = null;
    const mine = turn.current;
    since.current = Infinity;
    setReading(true);
    Promise.resolve(reading)
      .catch(() => {})
      .then(() => {
        if (turn.current !== mine) return;
        since.current = Date.now();
        setReading(false);
        if (!typingRef.current) {
          turn.current -= 1; // listen() counts a new turn; keep this one
          listen();
        }
      });
  }

  /** Stop listening and give the answer (what was typed, or what was heard). */
  function stop() {
    turn.current += 1;
    // Answered while the question was still being read (typing): reading is over now.
    if (since.current === Infinity) {
      since.current = Date.now();
      setReading(false);
    }
    const finals = live.current?.stop() || '';
    live.current = null;
    return (typingRef.current ? typedRef.current : heardRef.current || finals).trim();
  }

  /** "Type instead": keep what was heard so far in the box. */
  function switchToTyping() {
    live.current?.stop();
    live.current = null;
    setTyped(heardRef.current);
    setTyping(true);
  }

  /** Seconds of answer time so far: 0 while the question is still being read aloud (the clocks wait for it). */
  const elapsed = () => (since.current === Infinity ? 0 : (Date.now() - since.current) / 1000);
  const isReading = () => since.current === Infinity;

  return { canListen, typing, setTyping, heard, typed, setTyped, micError, listen, listenAfter, stop, switchToTyping, elapsed, isReading, reading, text: typing ? typed : heard };
}
