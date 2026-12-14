// Recording one answer, with live loudness for the waveform. Uses the site's own recorder
// (shared/lib/speech.js createSpeakingSession). If there is no microphone (blocked, none, old
// browser) the step still runs: the wave then moves by itself and the answer has no audio.
import { useCallback, useEffect, useRef, useState } from 'react';
import { createSpeakingSession } from '../../../shared/lib/speech.js';

export function useRecorder() {
  const [levels, setLevels] = useState([]);
  const [status, setStatus] = useState('idle'); // idle | recording | no-mic
  const session = useRef(null);
  const fake = useRef(null);
  const last = useRef(0);
  const startedAt = useRef(0);

  const stopFake = () => {
    clearInterval(fake.current);
    fake.current = null;
  };

  const start = useCallback(async () => {
    setLevels([]);
    startedAt.current = Date.now();
    const s = createSpeakingSession({
      onLevel: (v) => {
        const now = Date.now();
        if (now - last.current < 150) return; // about 7 bars a second
        last.current = now;
        setLevels((l) => [...l.slice(-200), v]);
      },
    });
    session.current = s;
    const res = await s.start();
    if (res.status === 'ok') {
      setStatus('recording');
      return 'ok';
    }
    // No microphone: a calm moving wave so the screen still shows time passing.
    session.current = null;
    setStatus('no-mic');
    fake.current = setInterval(() => setLevels((l) => [...l.slice(-200), 0.15 + Math.random() * 0.25]), 150);
    return res.status;
  }, []);

  /** Stop and get { url, duration, spokeSeconds, hasAudio, blob, getWav } (blob/getWav feed the real AI, lib/answer.js). */
  const stop = useCallback(async () => {
    stopFake();
    const duration = Math.round((Date.now() - startedAt.current) / 1000);
    const s = session.current;
    session.current = null;
    setStatus('idle');
    if (!s) return { url: null, duration, spokeSeconds: duration, hasAudio: false, blob: null, getWav: null };
    const out = await s.stop();
    return {
      url: out.blob ? URL.createObjectURL(out.blob) : null,
      duration: out.duration,
      spokeSeconds: out.measured ? out.loudSeconds : out.duration,
      hasAudio: !!out.blob,
      blob: out.blob || null,
      getWav: out.getWav || null,
    };
  }, []);

  // Leaving the page mid-answer: let go of the microphone.
  useEffect(
    () => () => {
      stopFake();
      session.current?.stop();
    },
    [],
  );

  return { levels, status, start, stop };
}
