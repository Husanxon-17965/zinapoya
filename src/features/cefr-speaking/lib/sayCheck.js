// "Say it" buttons: listen once with the browser's speech recognition and check that the target
// words were heard (whole words, 80%+ of them — the same check the site's Mistakes page uses).
// Browsers that cannot listen (e.g. Firefox): the tap counts as said, and the screen says so.
import { useCallback, useEffect, useRef, useState } from 'react';
import { listenOnce, recognitionSupported } from '../../../shared/lib/speech.js';
import { saidRight } from '../../progress/lib/mistakes.js';

/** state: idle | listening | right | wrong | unchecked; heard = what the browser heard. */
export function useSayCheck(target) {
  const [state, setState] = useState('idle');
  const [heard, setHeard] = useState('');
  const live = useRef(null);

  useEffect(() => {
    setState('idle');
    setHeard('');
  }, [target]);
  useEffect(() => () => live.current?.stop(), []);

  const listen = useCallback(async () => {
    if (!recognitionSupported()) {
      setState('unchecked');
      return 'unchecked';
    }
    setState('listening');
    setHeard('');
    const l = listenOnce({ timeoutMs: 9000 });
    live.current = l;
    try {
      const guesses = await l.result;
      const ok = guesses.some((g) => saidRight(g, target));
      setHeard(guesses[0] || '');
      setState(ok ? 'right' : 'wrong');
      return ok ? 'right' : 'wrong';
    } catch {
      setState('wrong');
      return 'wrong';
    } finally {
      live.current = null;
    }
  }, [target]);

  return { state, heard, listen };
}
