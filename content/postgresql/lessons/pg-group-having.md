---
title: Aggregates, GROUP BY, and HAVING
kind: theory_practice
xp: 10
---
=== theory
**Aggregate functions** squash many rows into one value:

| Function | Result |
|---|---|
| `COUNT(*)` | number of rows |
| `COUNT(col)` | number of non-NULL values |
| `SUM(col)`, `AVG(col)` | total, average |
| `MIN(col)`, `MAX(col)` | smallest, largest |

`GROUP BY` runs the aggregates once **per group**:
```sql
SELECT region, COUNT(*) AS sales, SUM(amount) AS total
FROM sales
GROUP BY region;
```
Rule: every column in the `SELECT` must either be inside an aggregate or listed in `GROUP BY`. Otherwise PostgreSQL complains `column "x" must appear in the GROUP BY clause`.

`WHERE` filters rows **before** grouping. **`HAVING`** filters groups **after** aggregating, so it can use aggregates:
```sql
SELECT region, SUM(amount) AS total
FROM sales
WHERE amount > 0
GROUP BY region
HAVING SUM(amount) > 100
ORDER BY total DESC;
```
`AVG` of integers returns a long decimal like `36.6666666666666667`. Wrap it in `ROUND(AVG(amount), 2)`.
=== task
From `sales`, build a per-region report with these columns:
- `region`
- `orders`: how many sales
- `total`: sum of `amount`
- `average`: average `amount`, rounded to 2 decimals

Only include regions whose `total` is **over 100**. Order by `total`, highest first.
=== hint
`GROUP BY region HAVING SUM(amount) > 100 ORDER BY total DESC`
=== starter
SELECT region, COUNT(*) AS orders
FROM sales
GROUP BY region;
=== solution
SELECT region,
       COUNT(*) AS orders,
       SUM(amount) AS total,
       ROUND(AVG(amount), 2) AS average
FROM sales
GROUP BY region
HAVING SUM(amount) > 100
ORDER BY total DESC;
=== setup
CREATE TABLE sales (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  region TEXT NOT NULL,
  product TEXT NOT NULL,
  amount INTEGER NOT NULL
);
INSERT INTO sales (region, product, amount) VALUES
  ('North', 'Lamp', 40),
  ('North', 'Desk', 120),
  ('South', 'Lamp', 35),
  ('South', 'Chair', 50),
  ('East', 'Desk', 110),
  ('East', 'Lamp', 25),
  ('East', 'Chair', 45),
  ('West', 'Chair', 60);
=== tests
code | Uses HAVING | /\bhaving\b/i
columns | Columns are region, orders, total, average | region, orders, total, average
result | Regions over 100, biggest first | SELECT region, COUNT(*), SUM(amount), ROUND(AVG(amount), 2) FROM sales GROUP BY region HAVING SUM(amount) > 100 ORDER BY 3 DESC;
