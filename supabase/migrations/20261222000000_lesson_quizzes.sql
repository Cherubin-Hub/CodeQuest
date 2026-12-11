-- Lesson quizzes: up to 5 multiple-choice questions shown before the code editor.
-- [{ "question": markdown, "choices": [markdown], "answer": index, "explain": markdown }]

alter table public.lessons
  add column if not exists quiz jsonb not null default '[]'::jsonb;
