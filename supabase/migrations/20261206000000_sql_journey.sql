-- SQL journey: courses may be in SQL, and SQL lessons carry a setup script that
-- builds the starting database (run in the learner's browser before their query).

alter table public.courses drop constraint if exists courses_language_check;
alter table public.courses
  add constraint courses_language_check check (language in ('javascript', 'python', 'sql'));

alter table public.lessons
  add column if not exists setup_code text not null default '';
