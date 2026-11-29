// Small per-device memory for the word pages ("I know it" words, solved structure checks).
// It lives in this browser only; the pages work the same when storage is blocked.
import { useCallback, useEffect, useState } from 'react';

const read = (key, fallback) => {
  try {
    const v = JSON.parse(localStorage.getItem(key) || 'null');
    return v ?? fallback;
  } catch {
    return fallback;
  }
};
const write = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage blocked: keep it for this visit only */
  }
};

// Every hook using the same key sees the same changes (e.g. the hub and a pack page).
const listeners = new Map();
const notify = (key) => (listeners.get(key) || []).forEach((cb) => cb());

/** A stored object { id: value }. set(id, value) — value undefined removes it. */
export function useStoredMap(key) {
  const [map, setMap] = useState(() => read(key, {}));
  useEffect(() => {
    const cb = () => setMap(read(key, {}));
    listeners.set(key, [...(listeners.get(key) || []), cb]);
    return () => listeners.set(key, (listeners.get(key) || []).filter((x) => x !== cb));
  }, [key]);
  const set = useCallback(
    (id, value) => {
      const next = { ...read(key, {}) };
      if (value === undefined) delete next[id];
      else next[id] = value;
      write(key, next);
      setMap(next);
      notify(key);
    },
    [key],
  );
  return [map, set];
}

export const KNOWN_KEY = 'zp_ww_known'; // { "pack:word": true }
export const CHECKS_KEY = 'zp_ww_checks'; // { structureId: true (right first time) | false }
export const knownId = (packId, word) => `${packId}:${word}`;
