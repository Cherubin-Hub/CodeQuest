---
title: Selecting Columns and Expressions
kind: theory_practice
xp: 10
---
=== theory
`SELECT ... FROM table` reads rows from a table. You choose which columns come back, and you can compute new ones:
```sql
SELECT * FROM menu;                      -- every column
SELECT name, price FROM menu;            -- just these two
SELECT name, price * 2 AS double_price   -- a computed column
FROM menu;
```
Useful bits:
- `*` means "all columns". Handy for exploring, but name your columns in real queries.
- Arithmetic works as expected: `+ - * /`. Careful: dividing two **integers** drops the remainder (`7 / 2` is `3`), while `NUMERIC` keeps decimals.
- `ROUND(value, 2)` rounds a numeric value to 2 decimal places.
- `||` joins text together: `name || ' (' || category || ')'`.
- `AS alias` names the result column. Without it PostgreSQL invents a name like `?column?`.

Rows come back in no guaranteed order unless you ask for one, which you'll learn soon with `ORDER BY`.
=== task
A cafe stores its drinks in `menu`. Write a query returning three columns:
1. `item`: the drink's `name`
2. `price`: the price as stored
3. `with_tax`: the price plus 8% tax (`price * 1.08`), rounded to 2 decimal places

Add `ORDER BY id` at the end so the rows come back in menu order.
=== hint
`SELECT name AS item, price, ROUND(price * 1.08, 2) AS with_tax FROM menu ORDER BY id;`
=== starter
SELECT name AS item
FROM menu;
=== solution
SELECT name AS item, price, ROUND(price * 1.08, 2) AS with_tax
FROM menu
ORDER BY id;
=== setup
CREATE TABLE menu (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  price NUMERIC(5, 2) NOT NULL
);
INSERT INTO menu VALUES
  (1, 'Espresso', 'coffee', 2.50),
  (2, 'Latte', 'coffee', 3.75),
  (3, 'Matcha', 'tea', 4.20),
  (4, 'Hot Chocolate', 'other', 3.10);
=== tests
columns | Columns are item, price, with_tax | item, price, with_tax
result | Prices with 8% tax, in menu order | SELECT name, price, ROUND(price * 1.08, 2) FROM menu ORDER BY id;
code | Uses ROUND | /round\s*\(/i
