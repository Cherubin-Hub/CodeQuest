-- General-purpose languages: Java, C#, Go, Ruby, and Lua.

alter table public.courses drop constraint if exists courses_language_check;
alter table public.courses
  add constraint courses_language_check check (language in ('javascript', 'python', 'sql', 'react', 'typescript', 'react-native', 'html', 'tailwind', 'node', 'nextjs', 'angular', 'vue', 'php', 'django', 'aspnet', 'terminal', 'powershell', 'git', 'docker', 'kubernetes', 'dart', 'flutter', 'swift', 'swiftui', 'kotlin', 'java', 'csharp', 'go', 'ruby', 'lua'));
