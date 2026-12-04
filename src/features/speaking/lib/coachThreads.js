// AI coach chats (screen 15), kept in this browser per student: newest first, at most 30.
// A message: { role: 'user' | 'model', text, attemptId? } — attemptId shows the answer card.
const MAX = 30;
const key = (uid) => `zp_coach_chats_${uid || 'me'}`;

export function loadThreads(uid) {
  try {
    const list = JSON.parse(localStorage.getItem(key(uid)));
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function saveThreads(uid, list) {
  try {
    localStorage.setItem(key(uid), JSON.stringify(list.slice(0, MAX)));
  } catch {
    /* storage full or blocked: the chat still works for this visit */
  }
}

export const newThread = () => ({ id: `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, title: '', updated: Date.now(), messages: [] });

/** 'today' | 'week' | 'older' for the list headings. */
export function threadGroup(ts, now = Date.now()) {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  if (ts >= start.getTime()) return 'today';
  if (ts >= start.getTime() - 6 * 86400000) return 'week';
  return 'older';
}

/** A short title from the first question (or the answer it is about). */
export function threadTitle(text, max = 42) {
  const s = String(text || '').replace(/\s+/g, ' ').trim();
  return s.length > max ? `${s.slice(0, max - 1).trimEnd()}…` : s;
}
