-- Lessons added to a journey after a learner already passed that point (e.g. new mastery
-- challenges) are open: they no longer lock the learner's later lessons.

create or replace function public.complete_lesson(p_lesson_id uuid)
returns json language plpgsql security definer set search_path = public as $$
declare
  v_user uuid := auth.uid();
  v_lesson public.lessons%rowtype;
  v_path uuid;
  v_step integer;
  v_chapter_pos integer;
  v_level text;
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

  -- Sequential unlock across the journey: the previous lesson (by course step,
  -- chapter position, lesson position) must be completed.
  select co.path_id, co.step, ch.position, co.level
    into v_path, v_step, v_chapter_pos, v_level
    from public.chapters ch
    join public.courses co on co.id = ch.course_id
   where ch.id = v_lesson.chapter_id;

  select l.id into v_prev
    from public.lessons l
    join public.chapters c on c.id = l.chapter_id
    join public.courses co on co.id = c.course_id
   where co.path_id = v_path
     and (co.step, c.position, l.position) < (v_step, v_chapter_pos, v_lesson.position)
   order by co.step desc, c.position desc, l.position desc
   limit 1;
  -- A lesson added before the learner's furthest finished lesson is open as well.
  if v_prev is not null
     and not exists (select 1 from public.lesson_progress where user_id = v_user and lesson_id = v_prev)
     and not exists (
       select 1
         from public.lesson_progress lp
         join public.lessons l on l.id = lp.lesson_id
         join public.chapters c on c.id = l.chapter_id
         join public.courses co on co.id = c.course_id
        where lp.user_id = v_user
          and co.path_id = v_path
          and (co.step, c.position, l.position) > (v_step, v_chapter_pos, v_lesson.position)
     ) then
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
  -- Final projects count toward the mastery mission too.
  if v_lesson.kind in ('mastery', 'project') then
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
    'streak', v_profile.streak_current,
    -- Passing a final project completes that skill level.
    'level_completed', case when v_lesson.kind = 'project' then v_level end
  );
end;
$$;
