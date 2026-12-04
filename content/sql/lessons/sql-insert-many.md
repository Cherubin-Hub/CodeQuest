---
title: Adding Several Rows
kind: theory_practice
---
=== theory
Got a whole box of new stuff? One `INSERT` can add many rows at once. Write `VALUES` once, then list each row in its own parentheses, separated by commas:

```sql
INSERT INTO plushies (name, animal, price)
VALUES
  ('Sir Fluff', 'bunny', 12.5),
  ('Captain Paws', 'cat', 15.0),
  ('Wobbles', 'penguin', 9.0);
```

Every row must give values for the same columns, in the same order. Only the last row ends with the semicolon.

This is tidier than three separate `INSERT` statements, and the database adds all the rows in one go.
=== task
A new shipment arrived for the `sneakers` table. Using **one** `INSERT` statement, add these three pairs, filling the columns `model`, `brand`, `size` and `price`:

| model | brand | size | price |
|---|---|---|---|
| Cloud Hopper | Zoomly | 42 | 89.99 |
| Street Comet | Kicko | 39 | 74.5 |
| Trail Ghost | Zoomly | 44 | 120.0 |
=== hint
One `INSERT INTO sneakers (model, brand, size, price) VALUES`, then three `(...)` groups separated by commas.
=== starter
-- Add the three new pairs in one INSERT

SELECT * FROM sneakers;
=== solution
INSERT INTO sneakers (model, brand, size, price)
VALUES
  ('Cloud Hopper', 'Zoomly', 42, 89.99),
  ('Street Comet', 'Kicko', 39, 74.5),
  ('Trail Ghost', 'Zoomly', 44, 120.0);

SELECT * FROM sneakers;
=== setup
CREATE TABLE sneakers (id INTEGER PRIMARY KEY, model TEXT, brand TEXT, size INTEGER, price REAL);
INSERT INTO sneakers (model, brand, size, price) VALUES
  ('Retro Blaze', 'Kicko', 41, 65.0),
  ('Sky Runner', 'Zoomly', 43, 99.99);
=== tests
code | Adds several rows in one VALUES list | /values\s*\([^;]*\)\s*,\s*\(/i
expr | There are now five pairs | SELECT COUNT(*) = 5 FROM sneakers
expr | Cloud Hopper is correct | SELECT COUNT(*) = 1 FROM sneakers WHERE model = 'Cloud Hopper' AND brand = 'Zoomly' AND size = 42 AND price = 89.99
expr | Street Comet and Trail Ghost are correct | SELECT COUNT(*) = 2 FROM sneakers WHERE (model = 'Street Comet' AND brand = 'Kicko' AND size = 39 AND price = 74.5) OR (model = 'Trail Ghost' AND brand = 'Zoomly' AND size = 44 AND price = 120)
