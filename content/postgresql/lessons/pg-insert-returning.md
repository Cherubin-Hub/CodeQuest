---
title: INSERT ... RETURNING
kind: theory_practice
xp: 10
---
=== theory
`INSERT` adds rows. List the columns, then one parenthesised group of values per row:
```sql
INSERT INTO orders (customer, total)
VALUES ('Ana', 25.00),
       ('Ben', 12.40);
```
Columns you leave out get their `DEFAULT` (or `NULL`), and identity columns get the next number.

But what id did the new row get? Other databases make you run a second query. PostgreSQL has **`RETURNING`**: the statement hands back columns of the rows it just wrote, like a `SELECT`:
```sql
INSERT INTO orders (customer, total)
VALUES ('Ana', 25.00)
RETURNING id, status;
```
```
id | status
---+-------
4  | new
(1 row)
```
`RETURNING` shows generated ids, defaults, and computed values without another round trip. `RETURNING *` returns every column. It works on `UPDATE` and `DELETE` too.
=== task
The `orders` table has `id` (identity), `customer`, `total` and `status` (default `'new'`). Three orders already exist.

In **one** `INSERT` statement, add two orders: `Dana` for `42.00` and `Eli` for `9.99`. Use `RETURNING` to get back the new rows' `id`, `customer` and `status`.
=== hint
`INSERT INTO orders (customer, total) VALUES (...), (...) RETURNING id, customer, status;`
=== starter
INSERT INTO orders (customer, total) VALUES ('Dana', 42.00);
=== solution
INSERT INTO orders (customer, total)
VALUES ('Dana', 42.00), ('Eli', 9.99)
RETURNING id, customer, status;
=== setup
CREATE TABLE orders (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  customer TEXT NOT NULL,
  total NUMERIC(8, 2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'new'
);
INSERT INTO orders (customer, total, status) VALUES
  ('Ana', 25.00, 'shipped'),
  ('Ben', 12.40, 'shipped'),
  ('Cleo', 61.75, 'new');
=== tests
code | Uses RETURNING | /\breturning\b/i
columns | Returns id, customer, status | id, customer, status
result | Returns orders 4 and 5 with status new | SELECT * FROM (VALUES (4, 'Dana', 'new'), (5, 'Eli', 'new')) AS t(id, customer, status);
expr | The table now has 5 orders | SELECT count(*) = 5 FROM orders
