-- CodeQuest initial schema
-- Content (paths/courses/chapters/lessons/missions) is read-only to signed-in users.
-- All game state changes go through SECURITY DEFINER functions so XP can't be edited directly.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Profiles
-- ---------------------------------------------------------------------------
create table public.profiles (
  id               uuid primary key references auth.users (id) on delete cascade,
  username         text not null unique,
  display_name     text,
  avatar_seed      text not null default 'blue',
  timezone         text not null default 'UTC',
  xp               integer not null default 0,
  level            integer not null default 1,
  gems             integer not null default 0,
  energy           integer not null default 0,   -- XP boosts: each one doubles XP of the next lesson
  streak_current   integer not null default 0,
  streak_best      integer not null default 0,
  last_active_date date,
  daily_goal       integer not null default 5 check (daily_goal between 1 and 20),
  created_at       timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Content
-- ---------------------------------------------------------------------------
create table public.paths (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,
  title       text not null,
  description text
);

create table public.courses (
  id          uuid primary key default gen_random_uuid(),
  path_id     uuid not null references public.paths (id) on delete cascade,
  step        integer not null,
  slug        text not null unique,
  title       text not null,
  description text,
  unique (path_id, step)
);

create table public.chapters (
  id             uuid primary key default gen_random_uuid(),
  course_id      uuid not null references public.courses (id) on delete cascade,
  position       integer not null,
  slug           text not null unique,
  title          text not null,
  cheat_sheet_md text,
  unique (course_id, position)
);

create table public.lessons (
  id           uuid primary key default gen_random_uuid(),
  chapter_id   uuid not null references public.chapters (id) on delete cascade,
  position     integer not null,
  slug         text not null unique,
  kind         text not null check (kind in ('theory_practice', 'mastery')),
  title        text not null,
  theory_md    text not null default '',
  task_md      text not null default '',
  hint         text,
  starter_code text not null default '',
  tests        jsonb not null default '[]'::jsonb,
  xp_reward    integer not null default 10,
  gem_reward   integer not null default 2,
  unique (chapter_id, position)
);

create table public.missions (
  id         uuid primary key default gen_random_uuid(),
  code       text not null unique,   -- complete_lessons | earn_xp | mastery
  title      text not null,
  target     integer not null,
  xp_reward  integer not null default 10,
  gem_reward integer not null default 5,
  position   integer not null default 0
);

-- ---------------------------------------------------------------------------
-- Player state
-- ---------------------------------------------------------------------------
create table public.lesson_progress (
  user_id      uuid not null references public.profiles (id) on delete cascade,
  lesson_id    uuid not null references public.lessons (id) on delete cascade,
  status       text not null default 'completed' check (status in ('completed')),
  xp_earned    integer not null default 0,
  completed_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

create table public.xp_events (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references public.profiles (id) on delete cascade,
  amount     integer not null,
  source     text not null,           -- lesson | mission
  ref_id     uuid,
  created_at timestamptz not null default now()
);
create index xp_events_user_created_idx on public.xp_events (user_id, created_at);
create index xp_events_created_idx on public.xp_events (created_at);

create table public.user_missions (
  user_id    uuid not null references public.profiles (id) on delete cascade,
  mission_id uuid not null references public.missions (id) on delete cascade,
  day        date not null,
  progress   integer not null default 0,
  claimed    boolean not null default false,
  primary key (user_id, mission_id, day)
);

-- ---------------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------------
alter table public.profiles        enable row level security;
alter table public.paths           enable row level security;
alter table public.courses         enable row level security;
alter table public.chapters        enable row level security;
alter table public.lessons         enable row level security;
alter table public.missions        enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.xp_events       enable row level security;
alter table public.user_missions   enable row level security;

create policy "own profile: read"   on public.profiles for select to authenticated using (id = auth.uid());
create policy "own profile: update" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- Only cosmetic/settings columns are user-editable; game stats change through functions only.
revoke update on public.profiles from authenticated, anon;
grant update (display_name, avatar_seed, timezone, daily_goal) on public.profiles to authenticated;

create policy "content: read paths"    on public.paths    for select to authenticated using (true);
create policy "content: read courses"  on public.courses  for select to authenticated using (true);
create policy "content: read chapters" on public.chapters for select to authenticated using (true);
create policy "content: read lessons"  on public.lessons  for select to authenticated using (true);
create policy "content: read missions" on public.missions for select to authenticated using (true);

create policy "own progress: read" on public.lesson_progress for select to authenticated using (user_id = auth.uid());
create policy "own xp: read"       on public.xp_events       for select to authenticated using (user_id = auth.uid());
create policy "own missions: read" on public.user_missions   for select to authenticated using (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------
-- Level L is reached at 50 * L * (L - 1) XP: 1→0, 2→100, 3→300, 4→600, 5→1000 ...
-- Keep in sync with lib/game.ts
create or replace function public.level_for_xp(p_xp integer)
returns integer language sql immutable as $$
  select greatest(1, floor((1 + sqrt(1 + 4 * greatest(p_xp, 0) / 50.0)) / 2)::integer);
$$;

create or replace function public.user_today(p_user uuid)
returns date language sql stable security definer set search_path = public as $$
  select (now() at time zone coalesce(
            (select timezone from public.profiles where id = p_user), 'UTC'))::date;
$$;

-- New auth user → profile row
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_username text;
  v_tz text;
begin
  v_username := lower(regexp_replace(
    coalesce(nullif(new.raw_user_meta_data ->> 'username', ''), split_part(new.email, '@', 1), 'coder'),
    '[^a-zA-Z0-9_]', '', 'g'));
  if length(v_username) < 3 then
    v_username := 'coder' || v_username;
  end if;
  if exists (select 1 from public.profiles where username = v_username) then
    v_username := v_username || '_' || substr(replace(new.id::text, '-', ''), 1, 5);
  end if;

  v_tz := coalesce(nullif(new.raw_user_meta_data ->> 'timezone', ''), 'UTC');
  if not exists (select 1 from pg_timezone_names where name = v_tz) then
    v_tz := 'UTC';
  end if;

  insert into public.profiles (id, username, display_name, timezone)
  values (new.id, v_username,
          coalesce(nullif(new.raw_user_meta_data ->> 'display_name', ''), v_username),
          v_tz);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Internal: bump today's mission counter
create or replace function public.bump_mission(p_user uuid, p_code text, p_amount integer, p_day date)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_mission uuid;
begin
  select id into v_mission from public.missions where code = p_code;
  if v_mission is null or p_amount <= 0 then
    return;
  end if;
  insert into public.user_missions (user_id, mission_id, day, progress)
  values (p_user, v_mission, p_day, p_amount)
  on conflict (user_id, mission_id, day)
  do update set progress = public.user_missions.progress + excluded.progress;
end;
$$;

-- Internal: add XP and recompute level
create or replace function public.award_xp(p_user uuid, p_amount integer, p_source text, p_ref uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_amount <= 0 then
    return;
  end if;
  insert into public.xp_events (user_id, amount, source, ref_id) values (p_user, p_amount, p_source, p_ref);
  update public.profiles
     set xp = xp + p_amount,
         level = public.level_for_xp(xp + p_amount)
   where id = p_user;
  perform public.bump_mission(p_user, 'earn_xp', p_amount, public.user_today(p_user));
end;
$$;

revoke execute on function public.bump_mission(uuid, text, integer, date) from public, anon, authenticated;
revoke execute on function public.award_xp(uuid, integer, text, uuid) from public, anon, authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Public RPCs
-- ---------------------------------------------------------------------------

-- Completes a lesson once. Re-completing returns already_completed = true and awards nothing.
create or replace function public.complete_lesson(p_lesson_id uuid)
returns json language plpgsql security definer set search_path = public as $$
declare
  v_user uuid := auth.uid();
  v_lesson public.lessons%rowtype;
  v_course uuid;
  v_prev uuid;
  v_today date;
  v_profile public.profiles%rowtype;
  v_xp integer;
  v_boosted boolean := false;
  v_old_level integer;
begin
  if v_user is null then
    raise exception 'not authenticated';
  end if;

  select * into v_lesson from public.lessons where id = p_lesson_id;
  if not found then
    raise exception 'lesson not found';
  end if;

  if exists (select 1 from public.lesson_progress where user_id = v_user and lesson_id = p_lesson_id) then
    return json_build_object('already_completed', true);
  end if;

  -- Sequential unlock: the previous lesson in the course must be completed.
  select course_id into v_course from public.chapters where id = v_lesson.chapter_id;
  select l.id into v_prev
    from public.lessons l
    join public.chapters c on c.id = l.chapter_id
   where c.course_id = v_course
     and (c.position, l.position) < (
           (select position from public.chapters where id = v_lesson.chapter_id), v_lesson.position)
   order by c.position desc, l.position desc
   limit 1;
  if v_prev is not null
     and not exists (select 1 from public.lesson_progress where user_id = v_user and lesson_id = v_prev) then
    raise exception 'lesson is locked';
  end if;

  select * into v_profile from public.profiles where id = v_user for update;
  v_old_level := v_profile.level;
  v_today := public.user_today(v_user);

  v_xp := v_lesson.xp_reward;
  if v_profile.energy > 0 then
    v_xp := v_xp * 2;
    v_boosted := true;
  end if;

  insert into public.lesson_progress (user_id, lesson_id, xp_earned) values (v_user, p_lesson_id, v_xp);

  update public.profiles
     set gems = gems + v_lesson.gem_reward,
         energy = case when v_boosted then energy - 1 else energy end,
         streak_current = case
           when last_active_date = v_today then streak_current
           when last_active_date = v_today - 1 then streak_current + 1
           else 1 end,
         streak_best = greatest(streak_best, case
           when last_active_date = v_today then streak_current
           when last_active_date = v_today - 1 then streak_current + 1
           else 1 end),
         last_active_date = v_today
   where id = v_user;

  perform public.award_xp(v_user, v_xp, 'lesson', p_lesson_id);
  perform public.bump_mission(v_user, 'complete_lessons', 1, v_today);
  if v_lesson.kind = 'mastery' then
    perform public.bump_mission(v_user, 'mastery', 1, v_today);
  end if;

  select * into v_profile from public.profiles where id = v_user;
  return json_build_object(
    'already_completed', false,
    'xp_earned', v_xp,
    'gems_earned', v_lesson.gem_reward,
    'boosted', v_boosted,
    'xp', v_profile.xp,
    'level', v_profile.level,
    'leveled_up', v_profile.level > v_old_level,
    'gems', v_profile.gems,
    'streak', v_profile.streak_current
  );
end;
$$;

-- Today's missions with progress
create or replace function public.get_daily_missions()
returns table (id uuid, code text, title text, target integer, xp_reward integer, gem_reward integer, progress integer, claimed boolean)
language sql stable security definer set search_path = public as $$
  select m.id, m.code, m.title, m.target, m.xp_reward, m.gem_reward,
         coalesce(um.progress, 0), coalesce(um.claimed, false)
    from public.missions m
    left join public.user_missions um
      on um.mission_id = m.id and um.user_id = auth.uid() and um.day = public.user_today(auth.uid())
   where auth.uid() is not null
   order by m.position;
$$;

-- Claim a finished mission. Claiming every mission of the day grants one XP boost (energy).
create or replace function public.claim_mission(p_mission_id uuid)
returns json language plpgsql security definer set search_path = public as $$
declare
  v_user uuid := auth.uid();
  v_today date;
  v_mission public.missions%rowtype;
  v_row public.user_missions%rowtype;
  v_all_claimed boolean;
begin
  if v_user is null then
    raise exception 'not authenticated';
  end if;
  v_today := public.user_today(v_user);

  select * into v_mission from public.missions where id = p_mission_id;
  if not found then
    raise exception 'mission not found';
  end if;

  select * into v_row from public.user_missions
   where user_id = v_user and mission_id = p_mission_id and day = v_today
   for update;
  if not found or v_row.progress < v_mission.target then
    raise exception 'mission not finished yet';
  end if;
  if v_row.claimed then
    return json_build_object('already_claimed', true);
  end if;

  update public.user_missions set claimed = true
   where user_id = v_user and mission_id = p_mission_id and day = v_today;
  update public.profiles set gems = gems + v_mission.gem_reward where id = v_user;
  perform public.award_xp(v_user, v_mission.xp_reward, 'mission', p_mission_id);

  select bool_and(coalesce(um.claimed, false)) into v_all_claimed
    from public.missions m
    left join public.user_missions um
      on um.mission_id = m.id and um.user_id = v_user and um.day = v_today;
  if v_all_claimed then
    update public.profiles set energy = energy + 1 where id = v_user;
  end if;

  return json_build_object('already_claimed', false, 'xp_earned', v_mission.xp_reward,
                           'gems_earned', v_mission.gem_reward, 'boost_earned', v_all_claimed);
end;
$$;

-- Weekly league table (Monday 00:00 UTC). Exposes only public profile fields.
create or replace function public.weekly_leaderboard(p_limit integer default 50)
returns table (user_id uuid, username text, display_name text, avatar_seed text, level integer,
               weekly_xp bigint, rank bigint, is_me boolean)
language sql stable security definer set search_path = public as $$
  with totals as (
    select p.id, p.username, p.display_name, p.avatar_seed, p.level,
           coalesce(sum(e.amount), 0)::bigint as weekly_xp
      from public.profiles p
      left join public.xp_events e
        on e.user_id = p.id and e.created_at >= date_trunc('week', now() at time zone 'UTC') at time zone 'UTC'
     group by p.id
  ), ranked as (
    select t.*, rank() over (order by t.weekly_xp desc, t.username) as rnk from totals t
  )
  select id, username, display_name, avatar_seed, level, weekly_xp, rnk, id = auth.uid()
    from ranked
   where auth.uid() is not null and (rnk <= p_limit or id = auth.uid())
   order by rnk;
$$;

grant execute on function public.complete_lesson(uuid)        to authenticated;
grant execute on function public.get_daily_missions()         to authenticated;
grant execute on function public.claim_mission(uuid)          to authenticated;
grant execute on function public.weekly_leaderboard(integer)  to authenticated;
revoke execute on function public.complete_lesson(uuid)       from anon, public;
revoke execute on function public.get_daily_missions()        from anon, public;
revoke execute on function public.claim_mission(uuid)         from anon, public;
revoke execute on function public.weekly_leaderboard(integer) from anon, public;
