---
title: WHERE, ORDER BY, LIMIT, and OFFSET
kind: theory_practice
xp: 10
---
=== theory
`WHERE` keeps only the rows where a condition is true:
```sql
SELECT title, year FROM movies
WHERE year >= 2000 AND rating >= 7.5;
```
Comparisons: `=`, `<>` (or `!=`), `<`, `<=`, `>`, `>=`. Combine them with `AND`, `OR`, `NOT` and parentheses. Shortcuts: `year BETWEEN 1990 AND 1999` (both ends included) and `genre IN ('drama', 'sci-fi')`.

`ORDER BY` sorts the result. Without it, the order is **not guaranteed**:
```sql
ORDER BY rating DESC, title   -- highest rating first, ties sorted A-Z
```
`ASC` (the default) sorts ascending; `DESC` sorts descending.

`LIMIT n` keeps the first `n` rows and `OFFSET m` skips `m` rows first. Together they give you **pages**:
```sql
-- page 2, with 5 rows per page
ORDER BY title
LIMIT 5 OFFSET 5;
```
The clauses always come in this order: `SELECT ... FROM ... WHERE ... ORDER BY ... LIMIT ... OFFSET ...`. Always pair `LIMIT` with `ORDER BY`, or "the first 3 rows" means nothing.
=== task
From `movies`, show the `title`, `year` and `rating` of films released in **2000 or later** with a rating of **at least 7.5**. Sort by rating (highest first), then title (A-Z). Skip the top result and show the **next 3**.
=== hint
`WHERE year >= 2000 AND rating >= 7.5 ORDER BY rating DESC, title LIMIT 3 OFFSET 1`
=== starter
SELECT title, year, rating
FROM movies;
=== solution
SELECT title, year, rating
FROM movies
WHERE year >= 2000 AND rating >= 7.5
ORDER BY rating DESC, title
LIMIT 3 OFFSET 1;
=== setup
CREATE TABLE movies (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title TEXT NOT NULL,
  year INTEGER NOT NULL,
  genre TEXT NOT NULL,
  rating NUMERIC(3, 1) NOT NULL
);
INSERT INTO movies (title, year, genre, rating) VALUES
  ('Spirited Away', 2001, 'animation', 8.6),
  ('The Matrix', 1999, 'sci-fi', 8.7),
  ('Inception', 2010, 'sci-fi', 8.8),
  ('Amelie', 2001, 'comedy', 8.3),
  ('Arrival', 2016, 'sci-fi', 7.9),
  ('Coco', 2017, 'animation', 8.4),
  ('Paddington 2', 2017, 'comedy', 7.8),
  ('Cats', 2019, 'musical', 2.8),
  ('Up', 2009, 'animation', 8.3),
  ('Heat', 1995, 'crime', 8.3);
=== tests
columns | Columns are title, year, rating | title, year, rating
result | The right page of results | SELECT title, year, rating FROM movies WHERE year >= 2000 AND rating >= 7.5 ORDER BY rating DESC, title LIMIT 3 OFFSET 1;
code | Uses OFFSET | /\boffset\b/i
