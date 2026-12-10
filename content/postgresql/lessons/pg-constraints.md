---
title: Constraints: PRIMARY KEY, NOT NULL, UNIQUE, CHECK
kind: theory_practice
xp: 10
---
=== theory
**Constraints** are rules the database enforces on every insert and update. Bad data is rejected with an error before it is ever stored, no matter which app or person sends it.
```sql
CREATE TABLE products (
  id    INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  sku   TEXT NOT NULL UNIQUE,
  name  TEXT NOT NULL,
  price NUMERIC(10, 2) NOT NULL CHECK (price > 0),
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0)
);
```
| Constraint | Rule |
|---|---|
| `PRIMARY KEY` | unique **and** not null. The row's identity (one per table) |
| `NOT NULL` | a value is required |
| `UNIQUE` | no two rows may share the value |
| `CHECK (condition)` | the condition must be true |
| `DEFAULT value` | not a rule: the value used when an insert leaves the column out |

When a rule is broken, PostgreSQL names it in the error:
```
ERROR: new row for relation "products" violates check constraint "products_price_check"
```
A `CHECK` can also be written at the table level, after the columns, to compare columns: `CHECK (sale_price < price)`.
=== task
Create a `products` table with:
- `id`: an `INTEGER` identity primary key
- `sku`: `TEXT`, required and unique
- `name`: `TEXT`, required
- `price`: `NUMERIC(10, 2)`, required, must be greater than 0
- `stock`: `INTEGER`, required, defaults to `0`, can never be negative

Then insert one product: sku `TEA-01`, name `Green Tea`, price `4.99` (leave `stock` out so the default applies), and `SELECT sku, name, price, stock FROM products;`
=== hint
Stack several constraints on one column: `stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0)`.
=== starter
CREATE TABLE products (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  sku TEXT,
  name TEXT,
  price NUMERIC(10, 2),
  stock INTEGER
);

INSERT INTO products (sku, name, price) VALUES ('TEA-01', 'Green Tea', 4.99);

SELECT sku, name, price, stock FROM products;
=== solution
CREATE TABLE products (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  sku TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  price NUMERIC(10, 2) NOT NULL CHECK (price > 0),
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0)
);

INSERT INTO products (sku, name, price) VALUES ('TEA-01', 'Green Tea', 4.99);

SELECT sku, name, price, stock FROM products;
=== tests
expr | A missing name is rejected | SELECT cq_rejects('INSERT INTO products (sku, price) VALUES (''X-1'', 1)')
expr | A missing sku is rejected | SELECT cq_rejects('INSERT INTO products (name, price) VALUES (''Mug'', 1)')
expr | A duplicate sku is rejected | SELECT cq_rejects('INSERT INTO products (sku, name, price) VALUES (''TEA-01'', ''Copy'', 3)')
expr | A price of 0 is rejected | SELECT cq_rejects('INSERT INTO products (sku, name, price) VALUES (''X-2'', ''Free'', 0)')
expr | Negative stock is rejected | SELECT cq_rejects('INSERT INTO products (sku, name, price, stock) VALUES (''X-3'', ''Mug'', 8, -1)')
expr | A valid product is accepted | SELECT NOT cq_rejects('INSERT INTO products (sku, name, price, stock) VALUES (''X-4'', ''Mug'', 8, 5)')
result | Green Tea was stored with stock defaulting to 0 | SELECT 'TEA-01', 'Green Tea', 4.99::numeric(10,2), 0;
