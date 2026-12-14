-- Zinapoya update 14: reminder settings for the CEFR Speaking stair (spec S20, 4.6) and the Telegram bot link.
-- Paste this file into Supabase → SQL Editor → Run. Then redeploy the "reminders" function and deploy "telegram".
-- Safe to run again.

-- 1. Each student's reminder settings -------------------------------------------------------------
create table if not exists public.reminder_settings (
  user_id          uuid primary key references auth.users on delete cascade,
  enabled          boolean not null default true,
  time             text    not null default '19:00' check (time = 'smart' or time ~ '^([01][0-9]|2[0-3]):00$'),
  channels         text[]  not null default array['push'],
  quiet_from       text    not null default '22:30' check (quiet_from ~ '^([01][0-9]|2[0-3]):[03]0$'),
  quiet_to         text    not null default '08:00' check (quiet_to ~ '^([01][0-9]|2[0-3]):[03]0$'),
  streak_rescue    boolean not null default true,
  leaderboard_news boolean not null default true,
  exam_countdown   boolean not null default true,
  exam_date        date,
  -- Telegram: the chat the bot writes to, and the one-time token of "/start <token>".
  telegram_chat_id bigint,
  telegram_token   text unique,
  -- What the server sent (used for "max 2 a day" and "3 ignored days → one calm message a week").
  sent_on          date,
  sent_kinds       text[]  not null default '{}',
  sent_days        date[]  not null default '{}',
  last_calm        date,
  updated_at       timestamptz not null default now()
);
alter table public.reminder_settings enable row level security;
drop policy if exists "own reminder settings read" on public.reminder_settings;
create policy "own reminder settings read" on public.reminder_settings for select using (auth.uid() = user_id);
grant select on public.reminder_settings to authenticated;
grant all on public.reminder_settings to service_role;

-- 2. Saving goes through this function: only the settings a student may change, checked. -----------
create or replace function public.save_reminder_settings(p jsonb)
returns void
language plpgsql
security definer set search_path = public
as $$
declare
  ch text[] := coalesce(array(select jsonb_array_elements_text(p->'channels')), array['push']);
begin
  if auth.uid() is null then raise exception 'Log in first'; end if;
  ch := array(select distinct c from unnest(ch) c where c in ('push', 'telegram', 'email'));
  insert into public.reminder_settings as r
    (user_id, enabled, time, channels, quiet_from, quiet_to, streak_rescue, leaderboard_news, exam_countdown, exam_date, updated_at)
  values (
    auth.uid(),
    coalesce((p->>'enabled')::boolean, true),
    coalesce(p->>'time', '19:00'),
    ch,
    coalesce(p->>'quietFrom', '22:30'),
    coalesce(p->>'quietTo', '08:00'),
    coalesce((p->>'streakRescue')::boolean, true),
    coalesce((p->>'leaderboardNews')::boolean, true),
    coalesce((p->>'examCountdown')::boolean, true),
    nullif(p->>'examDate', '')::date,
    now()
  )
  on conflict (user_id) do update set
    enabled = excluded.enabled, time = excluded.time, channels = excluded.channels,
    quiet_from = excluded.quiet_from, quiet_to = excluded.quiet_to,
    streak_rescue = excluded.streak_rescue, leaderboard_news = excluded.leaderboard_news,
    exam_countdown = excluded.exam_countdown, exam_date = excluded.exam_date, updated_at = now();
end;
$$;
revoke all on function public.save_reminder_settings(jsonb) from public, anon;
grant execute on function public.save_reminder_settings(jsonb) to authenticated;

-- 3. Telegram: a one-time token for the link t.me/<bot>?start=<token>, and unlinking. ---------------
create or replace function public.telegram_link_token()
returns text
language plpgsql
security definer set search_path = public
as $$
declare
  tok text := replace(gen_random_uuid()::text, '-', '');
begin
  if auth.uid() is null then raise exception 'Log in first'; end if;
  insert into public.reminder_settings (user_id, telegram_token) values (auth.uid(), tok)
  on conflict (user_id) do update set telegram_token = tok, updated_at = now();
  return tok;
end;
$$;
revoke all on function public.telegram_link_token() from public, anon;
grant execute on function public.telegram_link_token() to authenticated;

create or replace function public.telegram_unlink()
returns void
language sql
security definer set search_path = public
as $$
  update public.reminder_settings
  set telegram_chat_id = null, telegram_token = null,
      channels = array_remove(channels, 'telegram'), updated_at = now()
  where user_id = auth.uid();
$$;
revoke all on function public.telegram_unlink() from public, anon;
grant execute on function public.telegram_unlink() to authenticated;

-- 4. The reminder job now runs every hour (each student picks their own time), not once at 19:00. ---
select cron.unschedule('speakup-daily-reminder')
where exists (select 1 from cron.job where jobname = 'speakup-daily-reminder');

select cron.schedule(
  'speakup-daily-reminder',
  '0 * * * *',
  $$
  select net.http_post(
    url := 'https://tmmwqvffwulfcvjesmlr.supabase.co/functions/v1/reminders',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-cron-secret', (select value from public.app_secrets where key = 'cron_secret')
    ),
    body := '{}'::jsonb
  );
  $$
);

-- Let the website see the new functions straight away.
notify pgrst, 'reload schema';
