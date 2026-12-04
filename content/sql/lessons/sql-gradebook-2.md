---
title: Step 2: Add the Course Titles
kind: theory_practice
xp: 15
---
=== theory
Nice, names instead of numbers! But a score of `88` doesn't mean much until you know *which class* it's for. The course is still hiding behind `course_id`.

Since `grades` links to **two** other tables, you can add a second join to the same query. Each join gets its own alias and its own `ON`:

```sql
FROM grades AS g
JOIN students AS s ON g.student_id = s.id
JOIN courses AS c ON g.course_id = c.id
```

Then pick any column from any of the three tables, like `c.title` or `c.teacher`.
=== task
Extend your query by joining `courses` (alias `c`). Show three columns in this order: the student's `name`, the course `title`, and the `score`. Any row order is fine.
=== hint
Add `JOIN courses AS c ON g.course_id = c.id` and put `c.title` between `s.name` and `g.score`.
=== starter
SELECT s.name, g.score
FROM grades AS g
JOIN students AS s ON g.student_id = s.id;
-- Step 2: add the course title
=== solution
SELECT s.name, c.title, g.score
FROM grades AS g
JOIN students AS s ON g.student_id = s.id
JOIN courses AS c ON g.course_id = c.id;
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
code | Joins the courses table | /join\s+courses/i
rows | Name, course title and score for every grade | SELECT s.name, c.title, g.score FROM grades AS g JOIN students AS s ON g.student_id = s.id JOIN courses AS c ON g.course_id = c.id;
columns | Columns are name, title and score | name, title, score
