-- Zinapoya update 11: explained sample answers (Writing → Samples).
-- Paste this file into Supabase → SQL Editor → Run (after 10_writing.sql).
--
-- The 120 writing tasks and their B1–B2 / C1 sample answers live in writing_tasks / writing_samples
-- (12_writing_bank.sql + supabase/seed/12_writing_bank_seed.sql). The first time any student opens
-- "Explain this sample", the "writing" Edge Function asks the AI once and saves the notes here;
-- everyone after that reads the saved notes (no extra AI use).

create table if not exists public.writing_sample_notes (
  key        text primary key,                  -- task id | part | level | version
  task_id    text not null,
  part       text not null check (part in ('1.1', '1.2', '2')),
  level      text not null check (level in ('b', 'c1')),
  notes      jsonb not null,
  created_at timestamptz not null default now()
);
alter table public.writing_sample_notes enable row level security;

-- Only the Edge Function (service role) reads and writes these rows.
grant all on public.writing_sample_notes to service_role;

notify pgrst, 'reload schema';
