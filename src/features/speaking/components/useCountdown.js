import { useEffect, useRef, useState } from 'react';

// Counts down from `seconds` while `running`; calls onEnd once at zero.
// `paused` stops the clock without resetting it (practice mode's Pause); a new run (running turns
// true again, or `seconds` changes) starts from the full time.
export default function useCountdown(seconds, running, onEnd, paused = false) {
  const [remaining, setRemaining] = useState(seconds);
  const leftRef = useRef(seconds);
  const endRef = useRef(onEnd);
  endRef.current = onEnd;

  // A new run: back to the full time.
  useEffect(() => {
    leftRef.current = seconds;
    setRemaining(seconds);
  }, [seconds, running]);

  useEffect(() => {
    if (!running || paused) return undefined;
    const endsAt = Date.now() + leftRef.current * 1000;
    let done = false;
    const id = setInterval(() => {
      const left = Math.max(0, (endsAt - Date.now()) / 1000);
      leftRef.current = left;
      setRemaining(Math.ceil(left));
      if (left === 0 && !done) {
        done = true;
        clearInterval(id);
        endRef.current?.();
      }
    }, 200);
    return () => clearInterval(id);
  }, [seconds, running, paused]);

  return remaining;
}
