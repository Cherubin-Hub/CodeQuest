---
title: Views and Indexes
kind: theory_practice
xp: 10
---
=== theory
A **view** is a saved query with a name. You query it like a table, and it always shows current data, because the query re-runs each time:
```sql
CREATE VIEW big_orders AS
SELECT id, customer_id, total
FROM orders
WHERE total >= 100;

SELECT * FROM big_orders;
```
Views hide complicated joins behind a simple name and give everyone the same definition of "a big order". Use `CREATE OR REPLACE VIEW` to change one, and `DROP VIEW` to remove it.

An **index** is a lookup structure that makes searches on a column fast, like the index at the back of a book. Without one, PostgreSQL reads every row (a "sequential scan"):
```sql
CREATE INDEX idx_orders_customer_id ON orders (customer_id);
CREATE UNIQUE INDEX idx_users_email ON users (LOWER(email));  -- unique, case-insensitive
```
- Primary keys and `UNIQUE` constraints get an index automatically.
- Index columns you often filter or join on, such as foreign keys.
- Indexes aren't free: they use space and slow down writes a little. Don't index everything.
- `EXPLAIN SELECT ...` shows the query plan, so you can check whether an index is used.

Indexes never change query **results**, only speed.
=== task
1. Create an index named `idx_orders_customer_id` on `orders (customer_id)`.
2. Create a view named `big_orders` that shows `id`, `customer_id` and `total` of orders with a total of **100 or more**.
3. Insert a new order for customer `2` with total `150.00`, then `SELECT * FROM big_orders ORDER BY id;` and notice the new order shows up automatically.
=== hint
`CREATE INDEX idx_orders_customer_id ON orders (customer_id);` and `CREATE VIEW big_orders AS SELECT id, customer_id, total FROM orders WHERE total >= 100;`
=== starter
-- 1. index
-- 2. view
-- 3. insert, then query the view
=== solution
CREATE INDEX idx_orders_customer_id ON orders (customer_id);

CREATE VIEW big_orders AS
SELECT id, customer_id, total
FROM orders
WHERE total >= 100;

INSERT INTO orders (customer_id, total) VALUES (2, 150.00);

SELECT * FROM big_orders ORDER BY id;
=== setup
CREATE TABLE orders (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  customer_id INTEGER NOT NULL,
  total NUMERIC(8, 2) NOT NULL
);
INSERT INTO orders (customer_id, total) VALUES
  (1, 45.00), (2, 120.00), (1, 99.99), (3, 310.50), (2, 18.00), (3, 100.00);
=== tests
expr | The index idx_orders_customer_id exists on orders | SELECT EXISTS (SELECT 1 FROM pg_indexes WHERE tablename = 'orders' AND indexname = 'idx_orders_customer_id' AND indexdef ILIKE '%(customer_id)%')
expr | big_orders is a view | SELECT EXISTS (SELECT 1 FROM information_schema.views WHERE table_name = 'big_orders')
expr | The view picks up new rows automatically | SELECT count(*) = 4 FROM big_orders
result | View shows orders of 100 or more, including the new one | SELECT * FROM (VALUES (2, 2, 120.00), (4, 3, 310.50), (6, 3, 100.00), (7, 2, 150.00)) AS t(id, customer_id, total);
