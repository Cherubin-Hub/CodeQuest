---
title: Step 4: The Top Five
kind: theory_practice
xp: 15
---
=== theory
The list looks great, but the front-desk board only has room for **five** books. Which five? The best-loved ones, of course!

The `rating` column holds each book's average score from readers. To finish the list:

1. Show the `rating`, so readers can see why a book made the cut.
2. Sort with `ORDER BY rating DESC`, so the highest-rated book comes first.
3. Keep only the first five rows with `LIMIT 5`.

Clause order matters: `SELECT`, `FROM`, `WHERE`, `ORDER BY`, then `LIMIT` at the very end.

```sql
SELECT title, rating
FROM books
ORDER BY rating DESC
LIMIT 5;
```

Once this runs, Ms. Ines can pin the result straight onto the board. Quest complete!
=== task
Finish the query: add `rating` as a sixth column (after `series`), sort the available books by `rating` from **highest** to lowest, and keep only the **top 5**. Keep all the other columns and the filter as they are.
=== hint
Add `, rating` to the SELECT list, then `ORDER BY rating DESC` and `LIMIT 5` after the `WHERE` line.
=== starter
SELECT title, author, genre, year, COALESCE(series, 'Standalone') AS series
FROM books
WHERE available = 1;
-- Step 4: add rating, sort by it (highest first) and keep the top 5
=== solution
SELECT title, author, genre, year, COALESCE(series, 'Standalone') AS series, rating
FROM books
WHERE available = 1
ORDER BY rating DESC
LIMIT 5;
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
code | Sorts by rating, highest first | /order\s+by\s+rating\s+desc/i
code | Keeps the top 5 | /\blimit\s+5\b/i
result | Shows the five best available books | SELECT title, author, genre, year, COALESCE(series, 'Standalone'), rating FROM books WHERE available = 1 ORDER BY rating DESC LIMIT 5;
columns | Columns are title, author, genre, year, series, rating | title, author, genre, year, series, rating
