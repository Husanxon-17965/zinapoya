-- Zinapoya update 12: the writing task bank lives in the database.
-- Paste this file into Supabase → SQL Editor → Run (after 11_writing_samples.sql),
-- then run supabase/seed/12_writing_bank_seed.sql to fill it (made by scripts/build-writing-bank.mjs).
--
-- 120 tasks from the teacher's Markdown file: 60 Part 1 email sets (each = Task 1.1 + Task 1.2) and
-- 60 Part 2 questions, with B1–B2 and C1 sample answers. The website reads them a page at a time
-- (titles only for the list) and one task with its samples only when it is opened, so nothing heavy
-- is downloaded up front. Everyone, logged in or not, may read them; only the service role writes.

-- 1. Tasks ---------------------------------------------------------------------
create table if not exists public.writing_tasks (
  id          text primary key,                       -- e.g. m01-the-fitness-club-closes-for-a-month / q01-big-city-or-small-town
  grp         text not null check (grp in ('1', '2')), -- '1' = email set (Task 1.1 + 1.2), '2' = Part 2 question
  n           int  not null,                          -- number in the teacher's file
  title       text not null,
  genre       text check (genre in ('forum', 'blog', 'article')), -- Part 2 only
  intro       text,                                   -- "You are a member of…" / "You are taking part in…"
  from_name   text,                                   -- Part 1: who wrote the input email
  input       text not null,                          -- Part 1: the input email · Part 2: the question
  task11      text,                                   -- Part 1: instruction for Task 1.1
  task12      text,                                   -- Part 1: instruction for Task 1.2
  instruction text,                                   -- Part 2: instruction
  points      jsonb not null default '[]'::jsonb,     -- Part 1: [{ text }] the points Task 1.2 must cover
  created_at  timestamptz not null default now()
);
create index if not exists writing_tasks_grp_n on public.writing_tasks (grp, n);

-- 2. Sample answers ------------------------------------------------------------
create table if not exists public.writing_samples (
  task_id text not null references public.writing_tasks on delete cascade,
  part    text not null check (part in ('1.1', '1.2', '2')),
  level   text not null check (level in ('b', 'c1')),  -- b = B1–B2, c1 = C1
  body    text not null,
  words   int  not null default 0,
  primary key (task_id, part, level)                    -- also the index for "one task's samples"
);

-- 3. Access: read-only for the website ----------------------------------------
alter table public.writing_tasks enable row level security;
alter table public.writing_samples enable row level security;
drop policy if exists "writing tasks are public" on public.writing_tasks;
create policy "writing tasks are public" on public.writing_tasks for select using (true);
drop policy if exists "writing samples are public" on public.writing_samples;
create policy "writing samples are public" on public.writing_samples for select using (true);
grant select on public.writing_tasks, public.writing_samples to anon, authenticated;
grant all on public.writing_tasks, public.writing_samples to service_role;

notify pgrst, 'reload schema';
