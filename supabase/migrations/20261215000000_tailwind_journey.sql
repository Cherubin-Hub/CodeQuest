-- Tailwind CSS journey: utility-first styling compiled inside the sandboxed preview iframe.

alter table public.courses drop constraint if exists courses_language_check;
alter table public.courses
  add constraint courses_language_check check (language in ('javascript', 'python', 'sql', 'react', 'typescript', 'react-native', 'html', 'tailwind', 'node', 'nextjs', 'angular', 'vue'));
