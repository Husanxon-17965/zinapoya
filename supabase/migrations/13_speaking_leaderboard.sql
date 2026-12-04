-- Leaderboard page (Speaking redesign, screen 14).
-- Same points as weekly_leaderboard() (03_leaderboard.sql): 10 per answer, +5 for Part 2/3,
-- +20 per day with the daily challenge, game points ÷ 10. Weeks start Monday 00:00, Tashkent time.
-- Extra for the new page:
--   p_period   'week' (this week) | 'last' (last week) | 'all' (all time)
--   streak     days in a row with at least one answer (still alive if the last one was yesterday)
--   level_sum  average of the 4 AI criteria (0–40) over the last 10 marked answers; the site turns it
--              into the 0–75 score and a CEFR level with the official table (src/features/speaking/lib/scale.js)
--   prev_rank  place before today, so the page can show ▲ / ▼ moves since yesterday
--   players    how many students have points in this period
-- Like the old function, only the student's own user id is returned.
create or replace function public.speaking_leaderboard(p_period text default 'week')
returns table (rank int, user_id uuid, name text, avatar_url text, points int, is_me boolean,
               streak int, level_sum numeric, prev_rank int, players int)
language sql
stable
security definer set search_path = public
as $$
  with bounds as (
    select
      case p_period
        when 'last' then (date_trunc('week', now() at time zone 'Asia/Tashkent') - interval '7 days') at time zone 'Asia/Tashkent'
        when 'all' then '-infinity'::timestamptz
        else date_trunc('week', now() at time zone 'Asia/Tashkent') at time zone 'Asia/Tashkent'
      end as start,
      case p_period
        when 'last' then date_trunc('week', now() at time zone 'Asia/Tashkent') at time zone 'Asia/Tashkent'
        else 'infinity'::timestamptz
      end as stop,
      date_trunc('day', now() at time zone 'Asia/Tashkent') at time zone 'Asia/Tashkent' as today
  ),
  att as (
    select a.user_id, a.created_at, a.part, a.mode, a.created_at < b.today as before_today
    from attempts a, bounds b
    where a.created_at >= b.start and a.created_at < b.stop
  ),
  answer_pts as (
    select user_id,
           sum(10 + case when part in ('2', '3') then 5 else 0 end)
             + 20 * count(distinct case when mode = 'daily' then (created_at at time zone 'Asia/Tashkent')::date end) as pts,
           sum(case when before_today then 10 + case when part in ('2', '3') then 5 else 0 end else 0 end)
             + 20 * count(distinct case when mode = 'daily' and before_today then (created_at at time zone 'Asia/Tashkent')::date end) as pts_before
    from att
    group by user_id
  ),
  game_pts as (
    select g.user_id,
           round(sum(g.score) / 10.0) as pts,
           round(coalesce(sum(g.score) filter (where g.created_at < b.today), 0) / 10.0) as pts_before
    from game_scores g, bounds b
    where g.created_at >= b.start and g.created_at < b.stop
    group by g.user_id
  ),
  totals as (
    select p.id as user_id, p.name, p.avatar_url,
           (coalesce(an.pts, 0) + coalesce(ga.pts, 0))::int as points,
           (coalesce(an.pts_before, 0) + coalesce(ga.pts_before, 0))::int as points_before
    from profiles p
    left join answer_pts an on an.user_id = p.id
    left join game_pts ga on ga.user_id = p.id
    where p.role = 'student'
  ),
  ranked as (
    select (rank() over (order by points desc))::int as rank,
           row_number() over (order by points desc, name) as pos,
           case when points_before > 0 then (rank() over (order by points_before desc))::int end as prev_rank,
           (count(*) filter (where points > 0) over ())::int as players,
           user_id, name, avatar_url, points
    from totals
  ),
  shown as (
    select * from ranked
    where (pos <= 10 and points > 0) or user_id = auth.uid()
  ),
  days as (
    select distinct a.user_id, (a.created_at at time zone 'Asia/Tashkent')::date as d
    from attempts a
    where a.user_id in (select user_id from shown)
      and a.created_at > now() - interval '400 days'
  ),
  runs as (
    select user_id, max(d) as last_day, count(*)::int as len
    from (select user_id, d, d - (row_number() over (partition by user_id order by d))::int as grp from days) x
    group by user_id, grp
  ),
  streaks as (
    select user_id, len as streak
    from runs
    where last_day >= (now() at time zone 'Asia/Tashkent')::date - 1
  ),
  marked as (
    select a.user_id,
           least(greatest((a.scores->>'fluency')::numeric, 0), 10)
             + least(greatest((a.scores->>'vocabulary')::numeric, 0), 10)
             + least(greatest((a.scores->>'grammar')::numeric, 0), 10)
             + least(greatest((a.scores->>'task')::numeric, 0), 10) as s,
           row_number() over (partition by a.user_id order by a.created_at desc) as n
    from attempts a
    where a.user_id in (select user_id from shown)
      and jsonb_typeof(a.scores->'fluency') = 'number'
      and jsonb_typeof(a.scores->'vocabulary') = 'number'
      and jsonb_typeof(a.scores->'grammar') = 'number'
      and jsonb_typeof(a.scores->'task') = 'number'
  ),
  levels as (
    select user_id, round(avg(s), 2) as level_sum
    from marked
    where n <= 10
    group by user_id
  )
  select s.rank,
         case when s.user_id = auth.uid() then s.user_id end,
         s.name, s.avatar_url, s.points, s.user_id = auth.uid(),
         coalesce(st.streak, 0), l.level_sum, s.prev_rank, s.players
  from shown s
  left join streaks st on st.user_id = s.user_id
  left join levels l on l.user_id = s.user_id
  order by s.pos;
$$;
revoke all on function public.speaking_leaderboard(text) from public, anon;
grant execute on function public.speaking_leaderboard(text) to authenticated;

notify pgrst, 'reload schema';
