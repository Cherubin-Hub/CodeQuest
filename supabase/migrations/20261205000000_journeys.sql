-- Multiple journeys: each course has a programming language, and each learner
-- has a current journey (learning path) that drives the Journey page.

alter table public.courses
  add column if not exists language text not null default 'javascript'
  check (language in ('javascript', 'python'));

alter table public.profiles
  add column if not exists current_path text not null default 'software-engineer';

-- Learners may switch their own journey (the app validates the slug).
grant update (current_path) on public.profiles to authenticated;
