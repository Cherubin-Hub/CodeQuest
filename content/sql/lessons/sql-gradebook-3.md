---
title: Step 3: The Honor Roll
kind: theory_practice
xp: 15
---
=== theory
The principal wants an **honor roll**: every grade of 80 or more, best first.

Good news: a join doesn't change how the rest of a query works. `WHERE` and `ORDER BY` go after all the joins, and they can use columns from any joined table through its alias:

```sql
SELECT ...
FROM grades AS g
JOIN students AS s ON ...
JOIN courses AS c ON ...
WHERE g.score >= 80
ORDER BY g.score DESC;
```

The clause order is always the same: `SELECT`, `FROM` + joins, `WHERE`, then `ORDER BY`.
=== task
Keep the same three columns (`name`, `title`, `score`), but only show grades with a `score` of **80 or more**. Sort by `score`, highest first.
=== hint
Add `WHERE g.score >= 80` after the joins, then `ORDER BY g.score DESC`.
=== starter
SELECT s.name, c.title, g.score
FROM grades AS g
JOIN students AS s ON g.student_id = s.id
JOIN courses AS c ON g.course_id = c.id;
-- Step 3: keep scores of 80+ and sort best first
=== solution
SELECT s.name, c.title, g.score
FROM grades AS g
JOIN students AS s ON g.student_id = s.id
JOIN courses AS c ON g.course_id = c.id
WHERE g.score >= 80
ORDER BY g.score DESC;
=== setup
CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT, year INTEGER);
INSERT INTO students (id, name, year) VALUES
  (1, 'Ava', 7),
  (2, 'Ben', 8),
  (3, 'Chloe', 7),
  (4, 'Diego', 8),
  (5, 'Emi', 7);
CREATE TABLE courses (id INTEGER PRIMARY KEY, title TEXT, teacher TEXT);
INSERT INTO courses (id, title, teacher) VALUES
  (1, 'Algebra', 'Mr. Park'),
  (2, 'Biology', 'Ms. Lane'),
  (3, 'History', 'Mrs. Ortiz');
CREATE TABLE grades (id INTEGER PRIMARY KEY, student_id INTEGER, course_id INTEGER, score INTEGER);
INSERT INTO grades (id, student_id, course_id, score) VALUES
  (1, 1, 1, 92),
  (2, 1, 2, 88),
  (3, 2, 1, 75),
  (4, 2, 3, 81),
  (5, 3, 2, 95),
  (6, 3, 3, 90),
  (7, 4, 1, 68),
  (8, 4, 2, 72),
  (9, 5, 3, 85),
  (10, 5, 1, 79);
=== tests
code | Filters with WHERE | /\bwhere\b/i
code | Sorts by score, highest first | /order\s+by\s+(g\.)?score\s+desc/i
result | Honor roll grades, best first | SELECT s.name, c.title, g.score FROM grades AS g JOIN students AS s ON g.student_id = s.id JOIN courses AS c ON g.course_id = c.id WHERE g.score >= 80 ORDER BY g.score DESC;
