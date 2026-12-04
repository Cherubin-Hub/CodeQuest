---
title: Step 4: The Stock Report
kind: theory_practice
xp: 15
---
=== theory
The inventory is up to date. Now the owner wants to know where the money is sitting on the shelves: which games tie up the most cash?

The **stock value** of a game is its price times the number of copies:

```sql
price * stock
```

Prices have cents, so wrap the calculation in `ROUND(..., 2)` to keep it tidy, and give it a clear name with `AS`. Then sort so the most valuable game comes first.

Everything you've built still runs first: the table is created, filled and updated, and your report reads the result. That's the whole life of a database table in one script. Nice work, shopkeeper!
=== task
Keep Steps 1 to 3. Replace the final `SELECT * FROM games;` with a report that shows these columns, in this order:

1. `title`
2. `platform`
3. `stock`
4. `stock_value`: `price * stock` rounded to 2 decimal places

Sort the rows by `stock_value` from highest to lowest.
=== hint
`SELECT title, platform, stock, ROUND(price * stock, 2) AS stock_value FROM games ORDER BY stock_value DESC;`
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
UPDATE games
SET stock = stock + 10
WHERE stock = 0;

UPDATE games
SET price = price - 10
WHERE platform = 'Switch';

DELETE FROM games
WHERE title = 'Ocean Explorer';

-- Step 4: Replace this with the stock report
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

-- Step 4: The stock report
SELECT title, platform, stock, ROUND(price * stock, 2) AS stock_value
FROM games
ORDER BY stock_value DESC;
=== tests
code | Sorts by stock value, highest first | /order\s+by\s+(stock_value|round\s*\(\s*price\s*\*\s*stock\s*,\s*2\s*\)|4)\s+desc/i
columns | Columns are title, platform, stock, stock_value | title, platform, stock, stock_value
expr | The inventory changes from Steps 1 to 3 are still there | SELECT COUNT(*) = 5 AND SUM(title = 'Ocean Explorer') = 0 AND SUM(stock = 10) = 2 AND SUM(ROUND(price, 2) = 39.99 AND title = 'Dragon Courier') = 1 FROM games
result | Shows the right report | CREATE TABLE games (id INTEGER PRIMARY KEY, title TEXT NOT NULL UNIQUE, platform TEXT, price REAL, stock INTEGER DEFAULT 0); INSERT INTO games (title, platform, price, stock) VALUES ('Dragon Courier', 'Switch', 49.99, 8), ('Pixel Farm', 'PC', 19.99, 0), ('Galaxy Racers', 'PlayStation', 59.99, 3), ('Haunted Hotel', 'Switch', 39.99, 0), ('Retro Arcade Pack', 'PC', 14.99, 12), ('Ocean Explorer', 'Xbox', 29.99, 5); UPDATE games SET stock = stock + 10 WHERE stock = 0; UPDATE games SET price = price - 10 WHERE platform = 'Switch'; DELETE FROM games WHERE title = 'Ocean Explorer'; SELECT title, platform, stock, ROUND(price * stock, 2) AS stock_value FROM games ORDER BY stock_value DESC;
