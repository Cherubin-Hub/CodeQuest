-- Node.js and Next.js journeys: Node lessons run in a sandboxed Node simulation (Web Worker);
-- Next.js lessons run in an App Router simulation inside the sandboxed preview iframe.

alter table public.courses drop constraint if exists courses_language_check;
alter table public.courses
  add constraint courses_language_check check (language in ('javascript', 'python', 'sql', 'react', 'typescript', 'react-native', 'html', 'node', 'nextjs'));
