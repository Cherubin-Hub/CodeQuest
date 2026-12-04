---
title: Step 2: On the Shelf
kind: theory_practice
xp: 15
---
=== theory
Nice overview! But there's a problem: some of those books are out with other readers right now. Recommending a book nobody can borrow would be a letdown.

The `available` column tells you which ones are on the shelf: `1` means yes, `0` means it's borrowed. A `WHERE` clause keeps only the rows you want:

```sql
SELECT title
FROM books
WHERE available = 1;
```

Ms. Ines also likes to group her recommendations by mood, so the list should show each book's **genre** as well. Add it to the column list, right after the author.
=== task
Change your query so it shows `title`, `author`, `genre` and `year` (in that order), but only for books that are **available** (`available` is 1).
=== hint
Add `genre` between `author` and `year`, then add `WHERE available = 1` after `FROM books`.
=== starter
SELECT title, author, year
FROM books;
-- Step 2: add genre and keep only available books
=== solution
SELECT title, author, genre, year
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
code | Filters with WHERE | /\bwhere\b/i
result | Shows only the seven available books | SELECT title, author, genre, year FROM books WHERE available = 1;
columns | Columns are title, author, genre, year | title, author, genre, year
