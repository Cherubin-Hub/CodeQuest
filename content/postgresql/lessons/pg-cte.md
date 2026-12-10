---
title: CTEs with WITH
kind: theory_practice
xp: 10
---
=== theory
Nested subqueries get hard to read fast. A **Common Table Expression (CTE)** gives a subquery a **name** at the top of the statement, and you then use it like a table:
```sql
WITH totals AS (
  SELECT customer_id, SUM(total) AS spent
  FROM orders
  GROUP BY customer_id
)
SELECT c.name, t.spent
FROM totals t
JOIN customers c ON c.id = t.customer_id
WHERE t.spent > 50
ORDER BY t.spent DESC;
```
Read it top to bottom: first build `totals`, then query it. You can define several CTEs separated by commas, and later ones can use earlier ones:
```sql
WITH paid AS (
  SELECT * FROM orders WHERE status = 'paid'
),
per_customer AS (
  SELECT customer_id, COUNT(*) AS n FROM paid GROUP BY customer_id
)
SELECT * FROM per_customer;
```
A CTE exists only for the one statement that follows it. (`WITH RECURSIVE`, for walking trees and graphs, comes in a later course.)
=== task
Using a CTE, find the customers whose **paid** orders add up to **more than 50**.
1. Create a CTE named `paid_totals` with `customer_id` and `spent` (sum of `total`) for orders with `status = 'paid'` only.
2. Join it to `customers` and return `name` and `spent` for customers with `spent > 50`, highest first.
=== hint
`WITH paid_totals AS (SELECT customer_id, SUM(total) AS spent FROM orders WHERE status = 'paid' GROUP BY customer_id) SELECT ...`
=== starter
WITH paid_totals AS (
  -- customer_id, spent
)
SELECT ...;
=== solution
WITH paid_totals AS (
  SELECT customer_id, SUM(total) AS spent
  FROM orders
  WHERE status = 'paid'
  GROUP BY customer_id
)
SELECT c.name, p.spent
FROM paid_totals p
JOIN customers c ON c.id = p.customer_id
WHERE p.spent > 50
ORDER BY p.spent DESC;
=== setup
CREATE TABLE customers (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name TEXT NOT NULL
);
INSERT INTO customers (name) VALUES ('Ana'), ('Ben'), ('Cleo'), ('Dev');
CREATE TABLE orders (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers (id),
  total NUMERIC(8, 2) NOT NULL,
  status TEXT NOT NULL
);
INSERT INTO orders (customer_id, total, status) VALUES
  (1, 30.00, 'paid'), (1, 25.00, 'paid'), (2, 80.00, 'refunded'),
  (2, 20.00, 'paid'), (3, 99.90, 'paid'), (4, 45.00, 'paid'), (4, 40.00, 'pending');
=== tests
code | Defines the paid_totals CTE | /with\s+paid_totals\s+as\s*\(/i
columns | Columns are name and spent | name, spent
result | Customers with more than 50 in paid orders | SELECT * FROM (VALUES ('Cleo', 99.90), ('Ana', 55.00)) AS t(name, spent);
