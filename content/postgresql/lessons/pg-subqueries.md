---
title: Subqueries
kind: theory_practice
xp: 10
---
=== theory
A **subquery** is a `SELECT` inside another statement, wrapped in parentheses. PostgreSQL runs it and uses its result.

A subquery that returns **one value** can go anywhere a value can:
```sql
SELECT name, price
FROM products
WHERE price > (SELECT AVG(price) FROM products);
```
A subquery that returns **a column of values** works with `IN`:
```sql
SELECT name FROM customers
WHERE id IN (SELECT customer_id FROM orders WHERE total > 100);
```
`EXISTS (subquery)` is true when the subquery returns at least one row. Inside it, you can refer to the outer row (a **correlated** subquery):
```sql
SELECT p.name FROM products p
WHERE NOT EXISTS (SELECT 1 FROM order_items i WHERE i.product_id = p.id);  -- never ordered
```
A subquery in the `SELECT` list can add a value per row, e.g. `(SELECT MAX(price) FROM products) AS top_price`.
=== task
Two questions about the shop:
1. Which products cost **more than the average** price? Return their `name` and `price`, most expensive first.
2. Then write a second query: the `name` of every product that has **never been ordered** (no row in `order_items`), ordered by `name`.

Only the result of the **last** query is checked by the final test, but both must run.
=== hint
Query 1: `WHERE price > (SELECT AVG(price) FROM products)`. Query 2: `WHERE id NOT IN (SELECT product_id FROM order_items)` or `NOT EXISTS (...)`.
=== starter
SELECT name, price
FROM products
ORDER BY price DESC;
=== solution
SELECT name, price
FROM products
WHERE price > (SELECT AVG(price) FROM products)
ORDER BY price DESC;

SELECT p.name
FROM products p
WHERE NOT EXISTS (
  SELECT 1 FROM order_items i WHERE i.product_id = p.id
)
ORDER BY p.name;
=== setup
CREATE TABLE products (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name TEXT NOT NULL,
  price NUMERIC(6, 2) NOT NULL
);
INSERT INTO products (name, price) VALUES
  ('Notebook', 3.50), ('Fountain Pen', 45.00), ('Desk Lamp', 29.99),
  ('Stapler', 8.25), ('Backpack', 59.00), ('Eraser', 0.99);
CREATE TABLE order_items (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products (id),
  qty INTEGER NOT NULL
);
INSERT INTO order_items (product_id, qty) VALUES (1, 3), (2, 1), (1, 2), (5, 1), (6, 10);
=== tests
code | Compares against a subquery with AVG | /\(\s*select\s+avg\s*\(/i
includes | First query lists products above the average price | Fountain Pen | 45.00\nDesk Lamp    | 29.99\n(3 rows)
columns | Last query returns just name | name
result | Last query lists never-ordered products | SELECT name FROM products WHERE id NOT IN (SELECT product_id FROM order_items) ORDER BY name;
