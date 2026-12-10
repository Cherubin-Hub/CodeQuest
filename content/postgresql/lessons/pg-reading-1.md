---
title: Project Reading: The Broken Sales Dashboard
kind: theory_practice
xp: 10
---
=== theory
In real projects you'll spend more time **reading and fixing** SQL than writing it from scratch. This chapter gives you realistic queries from a team's codebase, each with a bug.

How to approach a broken query:
1. **Run it** and read the error message carefully. PostgreSQL's errors are precise and often name the exact column.
2. Read the query in the order PostgreSQL runs it: `FROM` / `JOIN` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` → `ORDER BY` → `LIMIT`.
3. Fix one thing at a time and re-run.

A classic error with grouping:
```
ERROR: column "p.name" must appear in the GROUP BY clause or be used in an aggregate function
```
After `GROUP BY`, each output row stands for a whole group. A column that isn't grouped could have many different values in that group, so PostgreSQL refuses to guess which one to show. (Exception: if you group by a table's primary key, you may select that table's other columns.)

Also watch for `WHERE` used with an aggregate: `WHERE SUM(...) > 10` is an error, because aggregate conditions belong in `HAVING`.
=== task
The dashboard query below was written by a teammate and crashes. It should show, for each **product category**, the number of units sold (`units`) and revenue (`revenue` = sum of `qty * unit_price`), but only categories with **more than 5 units** sold, biggest revenue first.

Run it, read the errors, and fix it. Keep the column names `category`, `units`, `revenue`.
=== hint
There are two bugs: a column that isn't grouped, and an aggregate condition in the wrong clause. Group by `p.category` only and move `SUM(i.qty) > 5` into a `HAVING`.
=== starter
-- dashboard/category_sales.sql
SELECT p.category,
       p.name,
       SUM(i.qty) AS units,
       SUM(i.qty * i.unit_price) AS revenue
FROM order_items i
JOIN products p ON p.id = i.product_id
WHERE SUM(i.qty) > 5
GROUP BY p.category
ORDER BY revenue DESC;
=== solution
-- dashboard/category_sales.sql
SELECT p.category,
       SUM(i.qty) AS units,
       SUM(i.qty * i.unit_price) AS revenue
FROM order_items i
JOIN products p ON p.id = i.product_id
GROUP BY p.category
HAVING SUM(i.qty) > 5
ORDER BY revenue DESC;
=== setup
CREATE TABLE products (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL
);
INSERT INTO products (name, category) VALUES
  ('Mug', 'kitchen'), ('Kettle', 'kitchen'), ('Poster', 'decor'),
  ('Candle', 'decor'), ('Notebook', 'office');
CREATE TABLE order_items (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products (id),
  qty INTEGER NOT NULL,
  unit_price NUMERIC(8, 2) NOT NULL
);
INSERT INTO order_items (product_id, qty, unit_price) VALUES
  (1, 4, 9.00), (2, 1, 35.00), (3, 2, 15.00), (4, 6, 7.50),
  (5, 3, 4.00), (1, 2, 9.00), (5, 1, 4.00);
=== tests
code | Uses HAVING for the aggregate condition | /\bhaving\s+sum\s*\(/i
columns | Columns are category, units, revenue | category, units, revenue
result | Categories with more than 5 units, by revenue | SELECT p.category, SUM(i.qty), SUM(i.qty * i.unit_price) FROM order_items i JOIN products p ON p.id = i.product_id GROUP BY p.category HAVING SUM(i.qty) > 5 ORDER BY 3 DESC;
