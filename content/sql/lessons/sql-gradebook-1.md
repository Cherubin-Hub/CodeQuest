---
title: Step 1: Names on the Grades
kind: theory_practice
xp: 15
---
=== theory
Welcome to Maplewood Middle School! The teachers keep their gradebook in three tables (check the **Tables** tab):

| Table      | What it holds                                  |
|------------|------------------------------------------------|
| `students` | `id`, `name`, `year`                           |
| `courses`  | `id`, `title`, `teacher`                       |
| `grades`   | `id`, `student_id`, `course_id`, `score`       |

`grades` is the table in the middle: each row says *which student* got *what score* in *which course*, using foreign keys.

Over the next five steps you'll grow a single query into a full report card. First, the raw `grades` rows only show numbers like `student_id = 3`, which isn't very friendly. Time to swap those ids for real names with a join:

```sql
SELECT s.name, g.score
FROM grades AS g
JOIN students AS s ON g.student_id = s.id;
```
=== task
Join `grades` (alias `g`) with `students` (alias `s`). Show two columns in this order: the student's `name` and the `score`. One row per grade; any order is fine.
=== hint
`FROM grades AS g JOIN students AS s ON g.student_id = s.id`, then select `s.name, g.score`.
=== starter
-- Step 1: show each grade with the student's name
=== solution
SELECT s.name, g.score
FROM grades AS g
JOIN students AS s ON g.student_id = s.id;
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
code | Joins grades with students | /join\s+students/i
rows | One row per grade with the student's name | SELECT s.name, g.score FROM grades AS g JOIN students AS s ON g.student_id = s.id;
columns | Columns are name and score | name, score
