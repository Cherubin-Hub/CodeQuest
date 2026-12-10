-- Data & AI journeys: PostgreSQL, R, Excel, Power BI (DAX) and AI Prompts get their own lesson
-- languages. Machine Learning, AI Engineering and PySpark lessons run on the Python runner.

alter table public.courses drop constraint if exists courses_language_check;
alter table public.courses
  add constraint courses_language_check check (language in ('javascript', 'python', 'sql', 'react', 'typescript', 'react-native', 'html', 'tailwind', 'node', 'nextjs', 'angular', 'vue', 'php', 'django', 'aspnet', 'terminal', 'powershell', 'git', 'docker', 'kubernetes', 'dart', 'flutter', 'swift', 'swiftui', 'kotlin', 'java', 'csharp', 'go', 'ruby', 'lua', 'postgresql', 'r', 'excel', 'powerbi', 'prompt'));
