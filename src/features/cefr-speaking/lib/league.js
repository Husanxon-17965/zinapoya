// The real League board (speaking_leaderboard() in Supabase, read only), loaded once and shared by
// the Leaderboard page and the side menu. Kept apart from board.js so those rules test without a network.
import { useEffect, useSyncExternalStore } from 'react';
import { api } from '../../../shared/lib/api.js';
import { fromServer } from './board.js';

let league = { status: 'idle', rows: [], players: 0, at: 0 };
const listeners = new Set();
const set = (next) => {
  league = next;
  listeners.forEach((cb) => cb());
};

/** Load the board (again if it is older than a minute, or when `force`). */
export function loadLeague(force = false) {
  if (league.status === 'loading') return;
  if (!force && league.status === 'ok' && Date.now() - league.at < 60e3) return;
  set({ ...league, status: 'loading' });
  api
    .speakingLeaderboard('week')
    .then((r) => set({ status: 'ok', rows: (r.rows || []).map(fromServer), players: r.rows?.[0]?.players ?? (r.rows || []).length, at: Date.now() }))
    .catch(() => set({ status: 'error', rows: [], players: 0, at: Date.now() }));
}

/**
 * The League board: { status: idle | loading | ok | error, rows, players }. Starts loading on first use.
 * enabled = false (signed out): nothing is loaded, because the board is only open to signed-in learners.
 */
export function useLeague(enabled = true) {
  const snap = useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => league,
  );
  useEffect(() => {
    if (enabled) loadLeague();
  }, [enabled]);
  return enabled ? snap : { status: 'signed-out', rows: [], players: 0 };
}
