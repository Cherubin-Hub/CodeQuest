---
title: Step 1: Meet the Catalog
kind: theory_practice
xp: 15
---
=== theory
Welcome to the **Maple Street Library**! The librarian, Ms. Ines, keeps every book in one table called `books`, and she'd love your help building a "Recommended Reads" list for the front desk. Over the next four steps you'll refine **one query** until it's ready to print.

Open the **Tables** tab to explore `books`. Each row is one book:

| Column | Meaning |
|---|---|
| `title`, `author`, `genre` | text about the book |
| `year`, `pages` | when it came out, how long it is |
| `rating` | readers' average score out of 5 |
| `available` | `1` if it's on the shelf, `0` if borrowed |
| `series` | the series name, or `NULL` for standalone books |

A good list starts small. Ms. Ines first wants a simple overview with just the essentials:

```sql
SELECT title, author
FROM books;
```
=== task
Show the `title`, `author` and `year` (in that order) of every book in the `books` table.
=== hint
List the three columns after `SELECT`, separated by commas, then `FROM books`.
=== starter
-- Step 1: title, author and year of every book
=== solution
SELECT title, author, year
FROM books;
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
code | Reads from the books table | /from\s+books/i
nocode | Picks columns instead of * | /select\s+\*/i
result | Lists title, author and year of all ten books | SELECT title, author, year FROM books;
columns | Columns are title, author, year | title, author, year
