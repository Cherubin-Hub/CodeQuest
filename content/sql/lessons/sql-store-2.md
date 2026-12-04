---
title: Step 2: Stock the Shelves
kind: theory_practice
xp: 15
---
=== theory
The shelves are built, now they need games! The owner has counted every box in the shop and handed you the list.

Remember, a single `INSERT` can add many rows:

```sql
INSERT INTO table_name (col1, col2)
VALUES
  (..., ...),
  (..., ...);
```

You don't need to give an `id`: the `INTEGER PRIMARY KEY` numbers each game for you (1, 2, 3...), in the order you list them.

Your `CREATE TABLE` from Step 1 is already in the editor. Keep it there and add your `INSERT` below it.
=== task
Below the `CREATE TABLE`, add these six games in **one** `INSERT`, in this order, filling `title`, `platform`, `price` and `stock`:

| title | platform | price | stock |
|---|---|---|---|
| Dragon Courier | Switch | 49.99 | 8 |
| Pixel Farm | PC | 19.99 | 0 |
| Galaxy Racers | PlayStation | 59.99 | 3 |
| Haunted Hotel | Switch | 39.99 | 0 |
| Retro Arcade Pack | PC | 14.99 | 12 |
| Ocean Explorer | Xbox | 29.99 | 5 |
=== hint
`INSERT INTO games (title, platform, price, stock) VALUES (...), (...), ...;` with six groups, then keep the `SELECT * FROM games;` at the end to check.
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

SELECT * FROM games;
=== tests
code | Adds the games in one VALUES list | /values\s*\([^;]*\)\s*,\s*\(/i
expr | The table still has its five columns | SELECT group_concat(name, ',') = 'id,title,platform,price,stock' FROM (SELECT name FROM pragma_table_info('games') ORDER BY cid)
expr | There are six games | SELECT COUNT(*) = 6 FROM games
expr | Every game has the right platform, price and stock | SELECT COUNT(*) = 6 FROM games WHERE (title, platform, price, stock) IN (VALUES ('Dragon Courier', 'Switch', 49.99, 8), ('Pixel Farm', 'PC', 19.99, 0), ('Galaxy Racers', 'PlayStation', 59.99, 3), ('Haunted Hotel', 'Switch', 39.99, 0), ('Retro Arcade Pack', 'PC', 14.99, 12), ('Ocean Explorer', 'Xbox', 29.99, 5))
expr | Games are numbered in the listed order | SELECT (SELECT id FROM games WHERE title = 'Dragon Courier') = 1 AND (SELECT id FROM games WHERE title = 'Ocean Explorer') = 6
