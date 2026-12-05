-- React Native journey: courses may be in React Native (rendered with react-native-web in a sandboxed preview).

alter table public.courses drop constraint if exists courses_language_check;
alter table public.courses
  add constraint courses_language_check check (language in ('javascript', 'python', 'sql', 'react', 'typescript', 'react-native'));
