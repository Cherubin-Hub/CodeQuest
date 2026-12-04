---
title: Step 4: Average per Student
kind: theory_practice
xp: 15
---
=== theory
Report cards are due! Each student needs one number: their **average score** across all their courses.

That's a job for `GROUP BY`, which works on joined rows just like on a single table. Group by the student, and `AVG` squashes each group's scores into one value:

```sql
SELECT s.name, ROUND(AVG(g.score), 1) AS avg_score
FROM grades AS g
JOIN students AS s ON g.student_id = s.id
GROUP BY s.id;
```

Grouping by `s.id` (instead of `s.name`) keeps two students who happen to share a name apart.

For this report you don't need course titles, so the `courses` join can go. And since every grade counts toward the average, the `score >= 80` filter has to go too.
=== task
Change your query to show one row per student with two columns in this order: the student's `name` and their average score rounded to 1 decimal place, named `avg_score`. Use **all** grades (no score filter). Sort by `avg_score`, highest first.
=== hint
Remove the `WHERE` and the `courses` join, select `s.name, ROUND(AVG(g.score), 1) AS avg_score`, add `GROUP BY s.id`, and `ORDER BY avg_score DESC`.
=== starter
SELECT s.name, c.title, g.score
FROM grades AS g
JOIN students AS s ON g.student_id = s.id
JOIN courses AS c ON g.course_id = c.id
WHERE g.score >= 80
ORDER BY g.score DESC;
-- Step 4: one row per student with their average score
=== solution
SELECT s.name, ROUND(AVG(g.score), 1) AS avg_score
FROM grades AS g
JOIN students AS s ON g.student_id = s.id
GROUP BY s.id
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
code | Groups with GROUP BY | /group\s+by/i
columns | Columns are name and avg_score | name, avg_score
result | Each student's average, highest first | SELECT s.name, ROUND(AVG(g.score), 1) AS avg_score FROM grades AS g JOIN students AS s ON g.student_id = s.id GROUP BY s.id ORDER BY avg_score DESC;
