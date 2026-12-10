---
title: CASE Expressions
kind: theory_practice
xp: 10
---
=== theory
`CASE` is SQL's if/else. It checks conditions in order and returns the value of the first one that's true:
```sql
SELECT name, score,
  CASE
    WHEN score >= 90 THEN 'A'
    WHEN score >= 80 THEN 'B'
    ELSE 'C'
  END AS grade
FROM results;
```
- Conditions are checked **top to bottom**, so put the strictest first.
- Without an `ELSE`, unmatched rows get `NULL`.
- All branches must return the same type.

There's also a short form that compares one value:
```sql
CASE status WHEN 'paid' THEN 'Done' WHEN 'pending' THEN 'Waiting' ELSE 'Other' END
```
`CASE` works anywhere an expression does: in `SELECT`, `WHERE`, `ORDER BY`, and inside aggregates. Combined with `COUNT` or `SUM` it can count several categories in one pass:
```sql
SELECT COUNT(CASE WHEN score >= 90 THEN 1 END) AS a_grades FROM results;
```
PostgreSQL also has a neater form for this: `COUNT(*) FILTER (WHERE score >= 90)`.
=== task
Label each order in `orders` by size. Return `id`, `total` and `size`, where `size` is:
- `large` when total is 100 or more
- `medium` when total is 30 or more
- `small` otherwise

Order by `id`.
=== hint
`CASE WHEN total >= 100 THEN 'large' WHEN total >= 30 THEN 'medium' ELSE 'small' END AS size`
=== starter
SELECT id, total
FROM orders
ORDER BY id;
=== solution
SELECT id, total,
  CASE
    WHEN total >= 100 THEN 'large'
    WHEN total >= 30 THEN 'medium'
    ELSE 'small'
  END AS size
FROM orders
ORDER BY id;
=== setup
CREATE TABLE orders (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  total NUMERIC(8, 2) NOT NULL
);
INSERT INTO orders (total) VALUES (12.00), (30.00), (99.99), (100.00), (250.50), (29.99);
=== tests
code | Uses CASE | /\bcase\b[\s\S]*\bend\b/i
columns | Columns are id, total, size | id, total, size
result | Each order labelled small, medium, or large | SELECT id, total, CASE WHEN total >= 100 THEN 'large' WHEN total >= 30 THEN 'medium' ELSE 'small' END FROM orders ORDER BY id;
