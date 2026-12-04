---
title: Recap: Top Sneakers
kind: mastery
---
=== theory
Sorting recap:

- `ORDER BY col` sorts ascending (A to Z, small to big); add `DESC` for the reverse.
- Separate several sort columns with commas to break ties.
- `ORDER BY` + `LIMIT n` gives you a **top-N** list: sort first, then keep only the first n rows.

Remember the clause order: `SELECT`, `FROM`, `WHERE`, `ORDER BY`, `LIMIT`.
=== task
The sneaker shop wants a "Top 3" banner. Using the `sneakers` table, show the `model` and `price` of the **3 most expensive** sneakers that are **in stock** (`stock` greater than 0), most expensive first.
=== hint
Filter with `WHERE stock > 0`, then `ORDER BY price DESC`, then `LIMIT 3`.
=== starter
-- Top 3 most expensive sneakers that are in stock
=== solution
SELECT model, price
FROM sneakers
WHERE stock > 0
ORDER BY price DESC
LIMIT 3;
=== setup
CREATE TABLE sneakers (id INTEGER PRIMARY KEY, model TEXT, brand TEXT, price INTEGER, stock INTEGER);
INSERT INTO sneakers (model, brand, price, stock) VALUES
  ('Cloud Hopper', 'Strida', 120, 4),
  ('Lava Runner', 'Peakfoot', 185, 0),
  ('Street Comet', 'Strida', 95, 12),
  ('Moon Walker X', 'Orbita', 160, 2),
  ('Trail Fox', 'Peakfoot', 140, 7),
  ('Retro Court', 'Orbita', 75, 0),
  ('Neon Dash', 'Strida', 110, 9);
=== tests
code | Uses ORDER BY ... DESC | /order\s+by\s+price\s+desc/i
code | Uses LIMIT | /\blimit\s+3\b/i
result | Shows the top 3 in-stock sneakers | SELECT model, price FROM sneakers WHERE stock > 0 ORDER BY price DESC LIMIT 3;
columns | Shows model and price | model, price
