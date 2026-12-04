---
title: Step 1: Build the Shelves
kind: theory_practice
xp: 15
---
=== theory
Welcome to **Pixel Pit Games**, a tiny shop that sells video games. The owner keeps the stock list on sticky notes, and it's chaos. Your job over the next four steps: build a proper inventory database.

1. Create the `games` table (this step).
2. Stock it with games.
3. Restock, discount and remove a discontinued game.
4. Write a stock report for the owner.

Your statements **build on each other**: each step starts with your code from the step before, and you add to it.

Every game needs an id, a title, the platform it runs on, a price and how many copies are on the shelf. Think about the rules too: a game without a title makes no sense, two games shouldn't share a title, and a brand-new game starts with no copies until it's counted.
=== task
Create a table named `games` with these columns, in this order:

1. `id`: `INTEGER PRIMARY KEY`
2. `title`: `TEXT`, `NOT NULL` and `UNIQUE`
3. `platform`: `TEXT`
4. `price`: `REAL`
5. `stock`: `INTEGER` with a `DEFAULT` of `0`
=== hint
One `CREATE TABLE games (...)` with five column definitions separated by commas. Constraints go right after each type.
=== starter
-- Step 1: Create the games table
=== solution
-- Step 1: Create the games table
CREATE TABLE games (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL UNIQUE,
  platform TEXT,
  price REAL,
  stock INTEGER DEFAULT 0
);

SELECT * FROM games;
=== tests
expr | games has id, title, platform, price, stock in that order | SELECT group_concat(name, ',') = 'id,title,platform,price,stock' FROM (SELECT name FROM pragma_table_info('games') ORDER BY cid)
expr | id is an INTEGER primary key | SELECT pk = 1 AND type = 'INTEGER' FROM pragma_table_info('games') WHERE name = 'id'
expr | title is TEXT, NOT NULL and UNIQUE | SELECT (SELECT "notnull" = 1 AND type = 'TEXT' FROM pragma_table_info('games') WHERE name = 'title') AND (SELECT COUNT(*) FROM pragma_index_list('games') AS il, pragma_index_info(il.name) AS ii WHERE il."unique" = 1 AND ii.name = 'title')
expr | platform is TEXT, price is REAL, stock is INTEGER defaulting to 0 | SELECT (SELECT type = 'TEXT' FROM pragma_table_info('games') WHERE name = 'platform') AND (SELECT type = 'REAL' FROM pragma_table_info('games') WHERE name = 'price') AND (SELECT type = 'INTEGER' AND dflt_value = '0' FROM pragma_table_info('games') WHERE name = 'stock')
