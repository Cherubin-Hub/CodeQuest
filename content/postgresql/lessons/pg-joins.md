---
title: INNER and LEFT JOIN
kind: theory_practice
xp: 10
---
=== theory
A **join** combines rows from two tables using a matching condition, usually a foreign key:
```sql
SELECT c.name, o.total
FROM orders o
JOIN customers c ON c.id = o.customer_id;
```
- `JOIN` (short for `INNER JOIN`) keeps only rows that have a match on **both** sides. A customer with no orders disappears.
- `LEFT JOIN` keeps **every** row from the left table. Where there's no match, the right side's columns are `NULL`.
```sql
SELECT c.name, o.total
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id;   -- customers without orders show total = NULL
```
`c` and `o` are **table aliases**. They keep queries short and say which table a column belongs to (`c.id` vs `o.id`).

Joins combine nicely with `GROUP BY`. Count matches with `COUNT(o.id)`, not `COUNT(*)`: for a customer with no orders the `LEFT JOIN` row has `o.id = NULL`, so `COUNT(o.id)` gives `0` while `COUNT(*)` would give `1`.

Missing sums can be filled with `COALESCE(SUM(o.total), 0)`.
=== task
List **every** customer with:
- `name`
- `orders`: how many orders they placed (0 if none)
- `spent`: the sum of their order totals (`0` if none)

Order by `spent` (highest first), then `name`.
=== hint
`FROM customers c LEFT JOIN orders o ON o.customer_id = c.id GROUP BY c.id, c.name`, with `COUNT(o.id)` and `COALESCE(SUM(o.total), 0)`.
=== starter
SELECT c.name, COUNT(*) AS orders, SUM(o.total) AS spent
FROM customers c
JOIN orders o ON o.customer_id = c.id
GROUP BY c.id, c.name
ORDER BY spent DESC, c.name;
=== solution
SELECT c.name,
       COUNT(o.id) AS orders,
       COALESCE(SUM(o.total), 0) AS spent
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.id, c.name
ORDER BY spent DESC, c.name;
=== setup
CREATE TABLE customers (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name TEXT NOT NULL
);
INSERT INTO customers (name) VALUES ('Ana'), ('Ben'), ('Cleo'), ('Dev');
CREATE TABLE orders (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers (id),
  total NUMERIC(8, 2) NOT NULL
);
INSERT INTO orders (customer_id, total) VALUES
  (1, 20.00), (2, 75.50), (1, 35.00), (3, 12.25), (2, 4.50), (1, 10.00);
=== tests
code | Uses LEFT JOIN | /left\s+(outer\s+)?join/i
columns | Columns are name, orders, spent | name, orders, spent
result | Every customer, including Dev with 0 orders | SELECT c.name, COUNT(o.id), COALESCE(SUM(o.total), 0) FROM customers c LEFT JOIN orders o ON o.customer_id = c.id GROUP BY c.id, c.name ORDER BY 3 DESC, c.name;
