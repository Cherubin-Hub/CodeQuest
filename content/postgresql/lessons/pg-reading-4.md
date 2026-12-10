---
title: Project Reading: The Disappearing Customers
kind: theory_practice
xp: 10
---
=== theory
This bug doesn't crash. It quietly gives the wrong answer, which makes it one of the most common mistakes with `LEFT JOIN`.
```sql
SELECT c.name, COUNT(o.id) AS orders_2025
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.ordered_on >= '2025-01-01'
GROUP BY c.id, c.name;
```
The `LEFT JOIN` keeps customers without orders by filling `o.*` with `NULL`. But then `WHERE o.ordered_on >= '2025-01-01'` runs, and for those rows the comparison is `NULL`, so **they're filtered out**. The `LEFT JOIN` has silently become an inner join.

The fix: put conditions on the **right-hand** table in the `ON` clause, so they decide which orders match instead of which customers survive:
```sql
LEFT JOIN orders o
  ON o.customer_id = c.id
 AND o.ordered_on >= '2025-01-01'
```
Rule of thumb: with `LEFT JOIN`, filters on the left table go in `WHERE`, filters on the right table go in `ON`.
=== task
Marketing wants **every active customer** with how many orders they placed in **2025** (`orders_2025`, 0 if none), ordered by `orders_2025` (highest first), then `name`. The query below loses the customers who didn't order in 2025. Fix it, but keep the active-customer filter.
=== hint
Move `o.ordered_on >= '2025-01-01'` from `WHERE` into the `LEFT JOIN ... ON` clause. `c.active` is a filter on the left table, so it stays in `WHERE`.
=== starter
-- marketing/orders_2025.sql
SELECT c.name, COUNT(o.id) AS orders_2025
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE c.active
  AND o.ordered_on >= '2025-01-01'
GROUP BY c.id, c.name
ORDER BY orders_2025 DESC, c.name;
=== solution
-- marketing/orders_2025.sql
SELECT c.name, COUNT(o.id) AS orders_2025
FROM customers c
LEFT JOIN orders o
  ON o.customer_id = c.id
 AND o.ordered_on >= '2025-01-01'
WHERE c.active
GROUP BY c.id, c.name
ORDER BY orders_2025 DESC, c.name;
=== setup
CREATE TABLE customers (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name TEXT NOT NULL,
  active BOOLEAN NOT NULL
);
INSERT INTO customers (name, active) VALUES
  ('Ana', true), ('Ben', true), ('Cleo', true), ('Dev', false), ('Eli', true);
CREATE TABLE orders (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers (id),
  ordered_on DATE NOT NULL
);
INSERT INTO orders (customer_id, ordered_on) VALUES
  (1, '2025-01-10'), (1, '2025-02-03'), (2, '2024-11-20'), (3, '2025-03-15'),
  (4, '2025-01-05'), (2, '2024-12-24'), (1, '2024-06-01');
=== tests
columns | Columns are name and orders_2025 | name, orders_2025
result | Every active customer, including those with 0 orders in 2025 | SELECT c.name, (SELECT COUNT(*) FROM orders o WHERE o.customer_id = c.id AND o.ordered_on >= '2025-01-01') AS n FROM customers c WHERE c.active ORDER BY n DESC, c.name;
code | Still uses LEFT JOIN | /left\s+(outer\s+)?join/i
