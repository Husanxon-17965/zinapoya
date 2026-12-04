// Which recordings (audio) to keep. Scores and transcripts are always kept; only the audio file goes.
// Rule (agreed with the owner, 2026-12-04): keep the newest 30 recordings AND each student's first
// answer to every question, so "then vs now" can always play the very first try.
export const MAX_RECORDINGS = 30;

const asc = (x, y) => (x.created_at < y.created_at ? -1 : x.created_at > y.created_at ? 1 : 0);

/** ids of the first answer to each question. rows: [{ id, question_id, created_at }]. */
export function firstAnswerIds(rows) {
  const first = new Map();
  for (const r of [...rows].sort(asc)) if (!first.has(r.question_id)) first.set(r.question_id, r.id);
  return new Set(first.values());
}

/** Rows whose audio should be deleted now. rows: every answer of the student (with or without audio). */
export function recordingsToDrop(rows, max = MAX_RECORDINGS) {
  const firsts = firstAnswerIds(rows);
  const withAudio = rows.filter((r) => r.recording_path).sort(asc).reverse();
  const newest = new Set(withAudio.slice(0, max).map((r) => r.id));
  return withAudio.filter((r) => !newest.has(r.id) && !firsts.has(r.id));
}

/** True when the next new recording will delete an older one (time to download what you want). */
export function audioIsFull(rows, max = MAX_RECORDINGS) {
  const firsts = firstAnswerIds(rows);
  return rows.filter((r) => r.recording_path && !firsts.has(r.id)).length >= max;
}

/** Save a recording to the device. `url` may be a signed URL on another site, so fetch it first. */
export async function downloadRecording(url, attempt) {
  const blob = await (await fetch(url)).blob();
  const ext = /mp4|m4a|aac/.test(blob.type) ? 'm4a' : /ogg/.test(blob.type) ? 'ogg' : /wav/.test(blob.type) ? 'wav' : 'webm';
  const d = new Date(attempt.created_at);
  const name = `zinapoya-part${String(attempt.part).replace('.', '-')}-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.${ext}`;
  const href = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = href;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(href), 4000);
}
