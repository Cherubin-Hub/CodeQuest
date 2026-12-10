---
title: Mastery: Design a Course Schema
kind: mastery
xp: 25
gems: 5
---
=== theory
Time to design a schema on your own. One new idea: a primary key can span **several columns**. Write it at the table level:
```sql
CREATE TABLE enrollments (
  student_id INTEGER REFERENCES students (id),
  course     TEXT,
  PRIMARY KEY (student_id, course)
);
```
Now each `(student_id, course)` **pair** must be unique: a student can take many courses, but can't enroll in the same course twice. A primary key column is automatically `NOT NULL`.

`CHECK (grade BETWEEN 0 AND 100)` is a neat way to write a range rule. A `CHECK` passes when the value is `NULL`, so an ungraded enrollment (grade `NULL`) is allowed.
=== task
Build a schema for a small school:

1. `students`:
   - `id`: `INTEGER` identity primary key
   - `name`: `TEXT`, required
   - `email`: `TEXT`, required and unique
2. `enrollments`:
   - `student_id`: `INTEGER` referencing `students (id)`
   - `course`: `TEXT`, required
   - `grade`: `INTEGER`, between 0 and 100 (may be empty)
   - primary key on `(student_id, course)`
3. Insert students `Mia` (`mia@school.test`) and `Omar` (`omar@school.test`), so they get ids 1 and 2.
4. Enroll Mia in `Math` with grade `91` and in `Art` with no grade, and Omar in `Math` with grade `78`.
5. Select `course`, `name` and `grade` for every enrollment, joined to students, ordered by `course`, then `name`.
=== hint
Insert students first: the enrollments need their ids. For the empty grade write `NULL`, or leave `grade` out of that row's column list.
=== starter
-- 1. students
-- 2. enrollments (composite primary key)
-- 3-4. data
-- 5. report: course | name | grade
=== solution
CREATE TABLE students (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE
);

CREATE TABLE enrollments (
  student_id INTEGER REFERENCES students (id),
  course TEXT NOT NULL,
  grade INTEGER CHECK (grade BETWEEN 0 AND 100),
  PRIMARY KEY (student_id, course)
);

INSERT INTO students (name, email) VALUES
  ('Mia', 'mia@school.test'),
  ('Omar', 'omar@school.test');

INSERT INTO enrollments (student_id, course, grade) VALUES
  (1, 'Math', 91),
  (1, 'Art', NULL),
  (2, 'Math', 78);

SELECT e.course, s.name, e.grade
FROM enrollments e
JOIN students s ON s.id = e.student_id
ORDER BY e.course, s.name;
=== tests
expr | A duplicate student email is rejected | SELECT cq_rejects('INSERT INTO students (name, email) VALUES (''Copy'', ''mia@school.test'')')
expr | A student needs a name | SELECT cq_rejects('INSERT INTO students (email) VALUES (''x@school.test'')')
expr | Enrolling twice in the same course is rejected | SELECT cq_rejects('INSERT INTO enrollments (student_id, course) VALUES (2, ''Math'')')
expr | A grade above 100 is rejected | SELECT cq_rejects('INSERT INTO enrollments (student_id, course, grade) VALUES (2, ''Art'', 101)')
expr | Enrolling an unknown student is rejected | SELECT cq_rejects('INSERT INTO enrollments (student_id, course) VALUES (42, ''Math'')')
expr | A new course for an existing student is accepted | SELECT NOT cq_rejects('INSERT INTO enrollments (student_id, course, grade) VALUES (2, ''Art'', 88)')
result | Report lists every enrollment | SELECT * FROM (VALUES ('Art', 'Mia', NULL::int), ('Math', 'Mia', 91), ('Math', 'Omar', 78)) AS t(course, name, grade);
