---
title: Window Functions
kind: theory_practice
xp: 10
---
=== theory
`GROUP BY` collapses rows into one per group. A **window function** computes across a group of rows but **keeps every row**. You mark it with `OVER (...)`:
```sql
SELECT name, department, salary,
       AVG(salary) OVER (PARTITION BY department) AS dept_avg
FROM employees;
```
Inside `OVER`:
- `PARTITION BY col` splits rows into groups (like `GROUP BY`, without collapsing)
- `ORDER BY col` orders rows within each partition

Ranking functions need an `ORDER BY`:

| Function | With salaries 90, 80, 80, 70 |
|---|---|
| `ROW_NUMBER()` | 1, 2, 3, 4 (ties get different numbers) |
| `RANK()` | 1, 2, 2, 4 (ties share, then skip) |
| `DENSE_RANK()` | 1, 2, 2, 3 (ties share, no gaps) |

With an `ORDER BY`, an aggregate becomes a **running total**:
```sql
SUM(amount) OVER (ORDER BY sold_on) AS running_total
```
`LAG(col)` and `LEAD(col)` read the previous or next row's value, which is great for "change since last time".

Window functions run after `WHERE` and `GROUP BY`, so to filter on one (e.g. "top 2 per department"), compute it in a CTE or subquery first.
=== task
For every employee return `name`, `department`, `salary` and `dept_rank`: their salary rank **within their department** (highest salary = 1), where equal salaries share a rank and the next rank is skipped.

Order by `department`, then `dept_rank`, then `name`.
=== hint
`RANK() OVER (PARTITION BY department ORDER BY salary DESC) AS dept_rank`
=== starter
SELECT name, department, salary
FROM employees
ORDER BY department, salary DESC;
=== solution
SELECT name, department, salary,
       RANK() OVER (PARTITION BY department ORDER BY salary DESC) AS dept_rank
FROM employees
ORDER BY department, dept_rank, name;
=== setup
CREATE TABLE employees (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name TEXT NOT NULL,
  department TEXT NOT NULL,
  salary INTEGER NOT NULL
);
INSERT INTO employees (name, department, salary) VALUES
  ('Ana', 'Sales', 62000), ('Ben', 'Sales', 58000), ('Cy', 'Sales', 62000), ('Dee', 'Sales', 51000),
  ('Eli', 'IT', 90000), ('Fay', 'IT', 85000), ('Gus', 'IT', 99000),
  ('Hal', 'HR', 55000);
=== tests
code | Uses RANK() OVER | /rank\s*\(\s*\)\s*over\s*\(/i
code | Partitions by department | /partition\s+by\s+department/i
columns | Columns are name, department, salary, dept_rank | name, department, salary, dept_rank
result | Ranks within each department, ties shared | SELECT name, department, salary, RANK() OVER (PARTITION BY department ORDER BY salary DESC) AS r FROM employees ORDER BY department, r, name;
