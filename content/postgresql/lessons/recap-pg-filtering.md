---
title: Recap: Staff Directory Search
kind: mastery
xp: 25
gems: 5
---
=== theory
Quick recap of the chapter:

- `WHERE` with `AND` / `OR` / `NOT`, `BETWEEN`, and `IN (...)` filters rows. Use parentheses when you mix `AND` and `OR`.
- `ORDER BY col DESC, other` sorts; `LIMIT n OFFSET m` pages through results.
- `ILIKE '%text%'` matches text in any case; `_` matches one character.
- `IS NULL` / `IS NOT NULL` test for missing values; `COALESCE(x, fallback)` fills them in.

`COALESCE` works on numbers too, and you can sort by an alias: `ORDER BY total_pay DESC`.
=== task
HR wants the staff directory search. From `employees`, return `name`, `department` and `total_pay` (salary plus bonus, counting a missing bonus as `0`) for employees who:
- work in `Engineering` **or** `Design`, and
- have a job `title` containing `senior` in any letter case

Order by `total_pay` (highest first), then `name`, and return at most **3** rows.
=== hint
`salary + COALESCE(bonus, 0) AS total_pay` with `WHERE department IN ('Engineering', 'Design') AND title ILIKE '%senior%'`.
=== starter
-- name | department | total_pay
=== solution
SELECT name, department, salary + COALESCE(bonus, 0) AS total_pay
FROM employees
WHERE department IN ('Engineering', 'Design')
  AND title ILIKE '%senior%'
ORDER BY total_pay DESC, name
LIMIT 3;
=== setup
CREATE TABLE employees (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name TEXT NOT NULL,
  title TEXT NOT NULL,
  department TEXT NOT NULL,
  salary INTEGER NOT NULL,
  bonus INTEGER
);
INSERT INTO employees (name, title, department, salary, bonus) VALUES
  ('Priya', 'Senior Engineer', 'Engineering', 120000, 10000),
  ('Tom', 'Engineer', 'Engineering', 95000, NULL),
  ('Lena', 'SENIOR designer', 'Design', 105000, NULL),
  ('Kwame', 'Senior Engineer', 'Engineering', 118000, 15000),
  ('Sofia', 'Senior Accountant', 'Finance', 99000, 5000),
  ('Jun', 'Senior UX Researcher', 'Design', 98000, 7000),
  ('Ravi', 'senior engineer', 'Engineering', 101000, NULL);
=== tests
columns | Columns are name, department, total_pay | name, department, total_pay
result | Top 3 senior Engineering/Design staff by total pay | SELECT name, department, salary + COALESCE(bonus, 0) FROM employees WHERE department IN ('Engineering', 'Design') AND title ILIKE '%senior%' ORDER BY 3 DESC, name LIMIT 3;
code | Uses COALESCE for missing bonuses | /coalesce\s*\(/i
