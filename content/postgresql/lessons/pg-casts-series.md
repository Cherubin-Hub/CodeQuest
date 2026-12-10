---
title: Casts and generate_series
kind: theory_practice
xp: 10
---
=== theory
A **cast** converts a value to another type. PostgreSQL's short form is `::`. The standard form is `CAST(... AS type)`:
```sql
SELECT '42'::INTEGER + 1;          -- 43
SELECT CAST('2025-03-01' AS DATE); -- 2025-03-01
SELECT 7 / 2;                      -- 3   (integer division)
SELECT 7::NUMERIC / 2;             -- 3.5000000000000000
SELECT 3.7::INTEGER;               -- 4   (rounds)
SELECT 'abc'::INTEGER;             -- ERROR: invalid input syntax
```
**`generate_series`** produces a set of rows from a start, a stop, and an optional step. Use it like a table:
```sql
SELECT n FROM generate_series(1, 5) AS n;               -- 1, 2, 3, 4, 5
SELECT d::date AS day
FROM generate_series('2025-03-01'::date, '2025-03-03'::date, INTERVAL '1 day') AS d;
```
With dates it returns timestamps, so cast each one back with `::date`.

Its killer use: **filling gaps**. A plain `GROUP BY` on sales can't show a day with no sales, because there are no rows for it. Generate every day, then `LEFT JOIN` the data onto it:
```sql
SELECT d::date AS day, COUNT(s.id) AS sales
FROM generate_series('2025-03-01'::date, '2025-03-07'::date, INTERVAL '1 day') AS d
LEFT JOIN sales s ON s.sold_on = d::date
GROUP BY d
ORDER BY d;
```
=== task
Build a daily sales chart for the first week of March 2025 (`2025-03-01` to `2025-03-07`). Return one row for **every** day, including days with no sales:
- `day`: the date (as a `DATE`)
- `sales`: how many sales happened that day
- `revenue`: total `amount` that day, `0` when there were none

Order by `day`.
=== hint
Start `FROM generate_series('2025-03-01'::date, '2025-03-07'::date, INTERVAL '1 day') AS d`, `LEFT JOIN sales s ON s.sold_on = d::date`, and use `COALESCE(SUM(s.amount), 0)`.
=== starter
SELECT sold_on AS day, COUNT(*) AS sales, SUM(amount) AS revenue
FROM sales
GROUP BY sold_on
ORDER BY sold_on;
=== solution
SELECT d::date AS day,
       COUNT(s.id) AS sales,
       COALESCE(SUM(s.amount), 0) AS revenue
FROM generate_series('2025-03-01'::date, '2025-03-07'::date, INTERVAL '1 day') AS d
LEFT JOIN sales s ON s.sold_on = d::date
GROUP BY d
ORDER BY d;
=== setup
CREATE TABLE sales (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  sold_on DATE NOT NULL,
  amount NUMERIC(8, 2) NOT NULL
);
INSERT INTO sales (sold_on, amount) VALUES
  ('2025-03-01', 20.00), ('2025-03-01', 15.50), ('2025-03-03', 42.00),
  ('2025-03-04', 8.25), ('2025-03-04', 11.75), ('2025-03-04', 30.00),
  ('2025-03-07', 19.99), ('2025-03-09', 50.00);
=== tests
code | Uses generate_series | /generate_series\s*\(/i
code | Uses a :: cast | /::\s*date/i
columns | Columns are day, sales, revenue | day, sales, revenue
result | Seven days, gaps filled with zeros | SELECT d::date, COUNT(s.id), COALESCE(SUM(s.amount), 0) FROM generate_series(DATE '2025-03-01', DATE '2025-03-07', INTERVAL '1 day') AS d LEFT JOIN sales s ON s.sold_on = d::date GROUP BY d ORDER BY d;
