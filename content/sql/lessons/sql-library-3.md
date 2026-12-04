---
title: Step 3: Series or Standalone?
kind: theory_practice
xp: 15
---
=== theory
Readers often ask, "Is this part of a series?" The `series` column knows, but for standalone books it holds `NULL`, which would print as a bare `NULL` on the list. Not very welcoming!

You already know the fix: `COALESCE` returns the first value that isn't NULL, so you can swap the gap for a friendly word.

```sql
SELECT title, COALESCE(series, 'Standalone') AS series
FROM books;
```

Books in a series keep their series name, and every other book shows `Standalone`. Remember the alias, so the column is called `series` instead of the whole expression.
=== task
Add a fifth column to your query: the book's `series`, showing `Standalone` when it's missing. Name it `series`. Keep the other columns (`title`, `author`, `genre`, `year`) and the available-only filter exactly as they are.
=== hint
Add `, COALESCE(series, 'Standalone') AS series` after `year` in the SELECT list.
=== starter
SELECT title, author, genre, year
FROM books
WHERE available = 1;
-- Step 3: add the series column ('Standalone' when missing)
=== solution
SELECT title, author, genre, year, COALESCE(series, 'Standalone') AS series
FROM books
WHERE available = 1;
=== setup
CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT, author TEXT, genre TEXT, year INTEGER, pages INTEGER, rating REAL, available INTEGER, series TEXT);
INSERT INTO books (title, author, genre, year, pages, rating, available, series) VALUES
  ('The Clockwork Garden', 'Mira Okafor', 'Fantasy', 2015, 342, 4.5, 1, 'Gearbloom'),
  ('Salt and Starlight', 'Jonas Reyes', 'Sci-Fi', 2019, 410, 4.2, 0, NULL),
  ('A Recipe for Rain', 'Lena Park', 'Mystery', 2011, 288, 3.9, 1, NULL),
  ('Dragons of the Low Tide', 'Mira Okafor', 'Fantasy', 2021, 505, 4.8, 1, 'Gearbloom'),
  ('The Last Lighthouse', 'Theo Brandt', 'Mystery', 2008, 256, 4.1, 0, NULL),
  ('Orbit of Small Things', 'Jonas Reyes', 'Sci-Fi', 2023, 380, 4.6, 1, 'Orbit Saga'),
  ('The Quiet Map', 'Lena Park', 'Adventure', 2017, 198, 3.7, 1, NULL),
  ('Moss and Mirrors', 'Ada Whitlock', 'Fantasy', 2012, 312, 4.0, 0, NULL),
  ('Signals from the Deep', 'Theo Brandt', 'Sci-Fi', 2020, 450, 4.3, 1, NULL),
  ('The Lantern Thief', 'Ada Whitlock', 'Adventure', 2018, 274, 4.4, 1, NULL);
=== tests
code | Uses COALESCE or IFNULL | /\b(coalesce|ifnull)\s*\(/i
result | Adds the series column for available books | SELECT title, author, genre, year, COALESCE(series, 'Standalone') FROM books WHERE available = 1;
columns | Columns are title, author, genre, year, series | title, author, genre, year, series
