---
title: Step 5: Above the School Average
kind: theory_practice
xp: 15
---
=== theory
Last step! The school is handing out "Rising Star" certificates to every student whose personal average beats the **overall average** of all grades in the school.

You need to filter *groups*, so this calls for `HAVING`, not `WHERE`. And the number to beat comes from a subquery, so it stays correct even when new grades arrive:

```sql
HAVING AVG(g.score) > (SELECT AVG(score) FROM grades)
```

`HAVING` goes right after `GROUP BY` and before `ORDER BY`. Note that the subquery reads the whole `grades` table on its own, ignoring the outer query's grouping.

That's the gradebook done: joins, filtering, sorting, grouping and a subquery, all in one report. Great work!
=== task
Keep your Step 4 query (columns `name`, `avg_score`, sorted by `avg_score` highest first), but only show students whose average is **greater than** the average of all scores in `grades`. Compute that overall average with a subquery.
=== hint
Add `HAVING AVG(g.score) > (SELECT AVG(score) FROM grades)` between `GROUP BY s.id` and `ORDER BY`.
=== starter
SELECT s.name, ROUND(AVG(g.score), 1) AS avg_score
FROM grades AS g
JOIN students AS s ON g.student_id = s.id
GROUP BY s.id
ORDER BY avg_score DESC;
-- Step 5: keep only students above the overall average
=== solution
SELECT s.name, ROUND(AVG(g.score), 1) AS avg_score
FROM grades AS g
JOIN students AS s ON g.student_id = s.id
GROUP BY s.id
HAVING AVG(g.score) > (SELECT AVG(score) FROM grades)
ORDER BY avg_score DESC;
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
code | Filters groups with HAVING | /\bhaving\b/i
code | Uses an AVG subquery | /\(\s*select\s+avg\s*\(\s*score\s*\)\s+from\s+grades/i
nocode | Doesn't hard-code the overall average | /82(\.5)?/
result | Students above the overall average | SELECT s.name, ROUND(AVG(g.score), 1) AS avg_score FROM grades AS g JOIN students AS s ON g.student_id = s.id GROUP BY s.id HAVING AVG(g.score) > (SELECT AVG(score) FROM grades) ORDER BY avg_score DESC;
