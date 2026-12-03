// Builds the writing bank from the teacher's Markdown file
// "CEFR Multilevel Writing 60 Part 1 tasks and 60 Part 2 questions with sample answ.md":
//   supabase/seed/writing_bank.json        — the parsed bank (tests and the local dev fallback read it)
//   supabase/seed/12_writing_bank_seed.sql — fills the writing_tasks / writing_samples tables
//                                            (run after supabase/migrations/12_writing_bank.sql; safe to run again)
// Run again whenever the Markdown changes:  node scripts/build-writing-bank.mjs
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(root, 'CEFR Multilevel Writing 60 Part 1 tasks and 60 Part 2 questions with sample answ.md');
const OUT = join(root, 'supabase/seed/writing_bank.json');
const SQL_OUT = join(root, 'supabase/seed/12_writing_bank_seed.sql');

const md = readFileSync(SRC, 'utf8').replace(/\r\n/g, '\n');
const slug = (s) =>
  s
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);

// Split into "### Task n. Title" / "### Question n. Title" blocks.
const blocks = md.split(/\n(?=### )/).filter((b) => /^### (Task|Question) \d+\./.test(b));

// "**Part 1.2 sample answer (C1, 133 words)**" → { part, level, text }
function samplesOf(block) {
  const out = [];
  const re = /\*\*Part (1\.1|1\.2|2) sample answer \((B1-B2|C1), (\d+) words\)\*\*\n([\s\S]*?)(?=\n\*\*Part |\n---|\n## |$)/g;
  let m;
  while ((m = re.exec(block))) out.push({ part: m[1], level: m[2] === 'C1' ? 'c1' : 'b', words: Number(m[3]), text: m[4].trim() });
  return out;
}

// Lines between the heading and the first bold line, minus the blockquote.
const quoteOf = (block) =>
  block
    .split('\n')
    .filter((l) => l.startsWith('>'))
    .map((l) => l.replace(/^>\s?/, ''))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

// Task 1.2 instruction → the action points ("Say how you feel, which option you prefer and why, and suggest a film…").
const STARTERS = 'say|suggest|give|describe|explain|offer|accept|mention|ask|tell|make|which|what|whether|how|when|where|why';
function pointsOf(instruction) {
  const body = instruction
    .replace(/^Write an? email to [^.]+\.\s*/, '')
    .replace(/\s*Write 120-150 words\.\s*$/, '')
    .replace(/\.$/, '');
  // Split on ", and X" / ", X" / " and X" only where X starts a new clause.
  const raw = body.split(new RegExp(`(?:,\\s*and\\s+|,\\s+|\\s+and\\s+)(?=(?:${STARTERS})\\b)`, 'i'));
  // "…which option you prefer and why" stays one point; "Say when and how you listen" too.
  const parts = [];
  for (let i = 0; i < raw.length; i++) {
    const p = raw[i].trim();
    if (/^why$/i.test(p) && parts.length) parts[parts.length - 1] += ' and why';
    else if (/^(say\s+)?(when|how|where|what)$/i.test(p) && raw[i + 1]) raw[i + 1] = `${p} and ${raw[i + 1]}`;
    else parts.push(p);
  }
  let verb = 'Say';
  return parts.map((p) => {
    const first = p.split(/\s+/)[0].toLowerCase();
    if (['say', 'suggest', 'give', 'describe', 'explain', 'offer', 'accept', 'mention', 'ask', 'tell', 'make'].includes(first)) {
      verb = p.split(/\s+/)[0];
      verb = verb[0].toUpperCase() + verb.slice(1);
      return { text: `${p[0].toUpperCase()}${p.slice(1)}.` };
    }
    return { text: `${verb} ${p}.` };
  });
}

const part1 = [];
const part2 = [];
for (const block of blocks) {
  const head = block.match(/^### (Task|Question) (\d+)\. (.+)$/m);
  const kind = head[1];
  const n = Number(head[2]);
  const title = head[3].trim();
  const lines = block.split('\n');
  const intro = lines.slice(1).find((l) => l.trim() && !l.startsWith('>'))?.trim() || '';
  const samples = samplesOf(block);
  const pick = (part, level) => samples.find((s) => s.part === part && s.level === level) || null;

  if (kind === 'Task') {
    const t11 = block.match(/\*\*Task 1\.1\.\*\* (.+)/)[1].trim();
    const t12 = block.match(/\*\*Task 1\.2\.\*\* (.+)/)[1].trim();
    const email = quoteOf(block);
    const sign = email.split('\n').pop();
    part1.push({
      id: `m${String(n).padStart(2, '0')}-${slug(title)}`,
      n,
      source: 'bank',
      title,
      role: intro,
      from: sign.replace(/^(Best|Kind) regards,\s*|^Regards,\s*|^Best wishes,\s*/i, '').trim(),
      email,
      task11: t11.replace(/-(?=\d)/g, '–'),
      task12: t12.replace(/(\d)-(\d)/g, '$1–$2'),
      points: pointsOf(t12),
      samples: {
        '1.1': { b: pick('1.1', 'b'), c1: pick('1.1', 'c1') },
        '1.2': { b: pick('1.2', 'b'), c1: pick('1.2', 'c1') },
      },
    });
  } else {
    const write = block.match(/^Write an? (forum post|blog post|article) of .+$/m);
    const genre = { 'forum post': 'forum', 'blog post': 'blog', article: 'article' }[write[1]];
    part2.push({
      id: `q${String(n).padStart(2, '0')}-${slug(title)}`,
      n,
      source: 'bank',
      genre,
      title,
      context: intro,
      question: quoteOf(block).replace(/^"|"$/g, '').replace(/^“|”$/g, ''),
      instruction: write[0].replace(/(\d)-(\d)/g, '$1–$2'),
      samples: { b: pick('2', 'b'), c1: pick('2', 'c1') },
    });
  }
}

// Keep only the text and word counts of the samples (part/level are known from the key).
const slim = (s) => (s ? { text: s.text, words: s.words } : null);
for (const t of part1) for (const k of ['1.1', '1.2']) t.samples[k] = { b: slim(t.samples[k].b), c1: slim(t.samples[k].c1) };
for (const q of part2) q.samples = { b: slim(q.samples.b), c1: slim(q.samples.c1) };

for (const t of part1) t.from = t.from.replace(/^Thank you,\s*/i, '');
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify({ part1, part2 }));

// SQL seed. Dollar quoting keeps apostrophes and quotes in the texts safe.
const q = (v) => {
  if (v === null || v === undefined) return 'null';
  if (typeof v === 'number') return String(v);
  if (v.includes('$zp$')) throw new Error('text contains the quote marker');
  return `$zp$${v}$zp$`;
};
const JSONB = (v) => ({ sql: `${q(JSON.stringify(v))}::jsonb` });
const taskRows = [];
const sampleRows = [];
for (const t of part1) {
  taskRows.push([t.id, '1', Number(t.n), t.title, null, t.role, t.from, t.email, t.task11, t.task12, null, JSONB(t.points)]);
  for (const part of ['1.1', '1.2'])
    for (const level of ['b', 'c1']) {
      const x = t.samples[part][level];
      if (x) sampleRows.push([t.id, part, level, x.text, x.words]);
    }
}
for (const t of part2) {
  taskRows.push([t.id, '2', Number(t.n), t.title, t.genre, t.context, null, t.question, null, null, t.instruction, JSONB([])]);
  for (const level of ['b', 'c1']) {
    const x = t.samples[level];
    if (x) sampleRows.push([t.id, '2', level, x.text, x.words]);
  }
}
const val = (row) => `(${row.map((v) => (v && v.sql ? v.sql : q(v))).join(', ')})`;
const sql = `-- Zinapoya writing bank: ${part1.length} Part 1 tasks, ${part2.length} Part 2 questions, ${sampleRows.length} sample answers.
-- Made by scripts/build-writing-bank.mjs from the teacher's Markdown file. Do not edit by hand.
-- Run after supabase/migrations/12_writing_bank.sql (Supabase → SQL Editor → Run). Safe to run again.
begin;
insert into public.writing_tasks (id, grp, n, title, genre, intro, from_name, input, task11, task12, instruction, points) values
${taskRows.map(val).join(',\n')}
on conflict (id) do update set grp = excluded.grp, n = excluded.n, title = excluded.title, genre = excluded.genre, intro = excluded.intro,
  from_name = excluded.from_name, input = excluded.input, task11 = excluded.task11, task12 = excluded.task12,
  instruction = excluded.instruction, points = excluded.points;

insert into public.writing_samples (task_id, part, level, body, words) values
${sampleRows.map(val).join(',\n')}
on conflict (task_id, part, level) do update set body = excluded.body, words = excluded.words;
commit;
`;
writeFileSync(SQL_OUT, sql);
console.log(`part1: ${part1.length}, part2: ${part2.length}, samples: ${sampleRows.length} -> ${OUT}, ${SQL_OUT} (${(sql.length / 1024).toFixed(0)} KB)`);
