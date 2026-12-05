-- TypeScript journey: courses may be in TypeScript (type-checked, then run in a Web Worker in the browser).

alter table public.courses drop constraint if exists courses_language_check;
alter table public.courses
  add constraint courses_language_check check (language in ('javascript', 'python', 'sql', 'react', 'typescript'));
