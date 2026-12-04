---
title: Step 3: Restock and Sale Day
kind: theory_practice
xp: 15
---
=== theory
Big news at Pixel Pit Games:

- A delivery truck just arrived with **10 extra copies** of every game that had sold out.
- It's Switch week: every **Switch** game is **10 off**.
- The publisher has stopped making **Ocean Explorer**, so it leaves the inventory.

An `UPDATE` can calculate a new value from the old one, which is perfect for restocking and discounts:

```sql
UPDATE games
SET stock = stock + 10
WHERE ...;
```

Double-check each `WHERE` before you run it. Forgetting it would restock (or discount) every game in the shop!
=== task
Keep your Step 1 and Step 2 code. Then add three statements, in this order:

1. **Restock:** add `10` to the `stock` of every game whose `stock` is `0`.
2. **Discount:** subtract `10` from the `price` of every game whose `platform` is `'Switch'`.
3. **Discontinue:** delete the game titled `Ocean Explorer`.

Use conditions on `stock`, `platform` and `title` as described, rather than ids.
=== hint
`UPDATE games SET stock = stock + 10 WHERE stock = 0;`, then a similar `UPDATE` for the price, then `DELETE FROM games WHERE title = 'Ocean Explorer';`.
=== starter
-- Step 1: Create the games table
CREATE TABLE games (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL UNIQUE,
  platform TEXT,
  price REAL,
  stock INTEGER DEFAULT 0
);

-- Step 2: Add the six games
INSERT INTO games (title, platform, price, stock)
VALUES
  ('Dragon Courier', 'Switch', 49.99, 8),
  ('Pixel Farm', 'PC', 19.99, 0),
  ('Galaxy Racers', 'PlayStation', 59.99, 3),
  ('Haunted Hotel', 'Switch', 39.99, 0),
  ('Retro Arcade Pack', 'PC', 14.99, 12),
  ('Ocean Explorer', 'Xbox', 29.99, 5);

-- Step 3: Restock, discount and remove Ocean Explorer

SELECT * FROM games;
=== solution
-- Step 1: Create the games table
CREATE TABLE games (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL UNIQUE,
  platform TEXT,
  price REAL,
  stock INTEGER DEFAULT 0
);

-- Step 2: Add the six games
INSERT INTO games (title, platform, price, stock)
VALUES
  ('Dragon Courier', 'Switch', 49.99, 8),
  ('Pixel Farm', 'PC', 19.99, 0),
  ('Galaxy Racers', 'PlayStation', 59.99, 3),
  ('Haunted Hotel', 'Switch', 39.99, 0),
  ('Retro Arcade Pack', 'PC', 14.99, 12),
  ('Ocean Explorer', 'Xbox', 29.99, 5);

-- Step 3: Restock, discount and remove Ocean Explorer
UPDATE games
SET stock = stock + 10
WHERE stock = 0;

UPDATE games
SET price = price - 10
WHERE platform = 'Switch';

DELETE FROM games
WHERE title = 'Ocean Explorer';

SELECT * FROM games;
=== tests
code | Uses UPDATE and DELETE with WHERE | /update\s+games[\s\S]*\bwhere\b[\s\S]*delete\s+from\s+games\s+where\b/i
expr | Sold-out games were restocked to 10 | SELECT COUNT(*) = 2 FROM games WHERE title IN ('Pixel Farm', 'Haunted Hotel') AND stock = 10
expr | Other stock levels are unchanged | SELECT COUNT(*) = 3 FROM games WHERE (title = 'Dragon Courier' AND stock = 8) OR (title = 'Galaxy Racers' AND stock = 3) OR (title = 'Retro Arcade Pack' AND stock = 12)
expr | Only Switch games are 10 off | SELECT COUNT(*) = 5 FROM games WHERE (title = 'Dragon Courier' AND ROUND(price, 2) = 39.99) OR (title = 'Haunted Hotel' AND ROUND(price, 2) = 29.99) OR (title = 'Pixel Farm' AND price = 19.99) OR (title = 'Galaxy Racers' AND price = 59.99) OR (title = 'Retro Arcade Pack' AND price = 14.99)
expr | Ocean Explorer is gone and five games remain | SELECT COUNT(*) = 5 AND SUM(title = 'Ocean Explorer') = 0 FROM games
