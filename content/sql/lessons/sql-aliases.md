---
title: Renaming with AS
kind: theory_practice
---
=== theory
Column names in a database are often short or clunky, like `price_usd`. You can give a column a friendlier label in your result with **`AS`**:

```sql
SELECT brand AS maker, size AS shoe_size FROM sneakers;
```

```
maker    | shoe_size
---------+----------
Zoomwave | 42
...
```

The new name is called an **alias**. It only changes the heading of the result; the table itself stays exactly the same.

A few tips:
- Keep aliases to one word (use `_` instead of spaces).
- You can alias some columns and leave others alone.
- Aliases become really handy soon, when you start calculating new columns.

Today's table is `sneakers`.
=== task
From the `sneakers` table, show `model` renamed to `sneaker`, and `price_usd` renamed to `price`, in that order.
=== hint
`SELECT model AS sneaker, ... FROM sneakers;`
=== starter
-- Rename model to sneaker and price_usd to price
SELECT model, price_usd FROM sneakers;
=== solution
SELECT model AS sneaker, price_usd AS price FROM sneakers;
=== setup
CREATE TABLE sneakers (id INTEGER PRIMARY KEY, model TEXT, brand TEXT, price_usd INTEGER, size INTEGER);
INSERT INTO sneakers (model, brand, price_usd, size) VALUES
  ('Cloud Hopper', 'Zoomwave', 120, 42),
  ('Street Comet', 'Kicklab', 95, 40),
  ('Trail Fox', 'Zoomwave', 140, 44),
  ('Retro Pop', 'Solestar', 80, 39);
=== tests
code | Uses AS | /\bas\b/i
result | Shows each model and price | SELECT model, price_usd FROM sneakers;
columns | Columns are named sneaker and price | sneaker, price
