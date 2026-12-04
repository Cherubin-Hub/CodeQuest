---
title: LIMIT and OFFSET
kind: theory_practice
---
=== theory
Sometimes you only want a peek at a few rows. **`LIMIT`** goes at the end of the query and caps how many rows come back:

```sql
SELECT player, score FROM arcade_scores LIMIT 2;
```

That returns just the first two rows.

**`OFFSET`** skips rows before the limit starts counting. Think of it like flipping pages on a leaderboard:

```sql
-- page 1: rows 1-3
SELECT player FROM arcade_scores LIMIT 3;
-- page 2: rows 4-6
SELECT player FROM arcade_scores LIMIT 3 OFFSET 3;
```

`LIMIT 3 OFFSET 3` means "skip 3 rows, then give me the next 3".

In `arcade_scores`, the rows were added from highest score to lowest, so the first rows are the leaders. (Later you'll learn to sort rows yourself.)
=== task
From `arcade_scores`, skip the first **2** rows and show the next **3**. Show the `player` and `score` columns, in that order.
=== hint
End the query with `LIMIT 3 OFFSET 2`.
=== starter
-- Skip 2 rows, then show 3
SELECT player, score FROM arcade_scores;
=== solution
SELECT player, score
FROM arcade_scores
LIMIT 3 OFFSET 2;
=== setup
CREATE TABLE arcade_scores (id INTEGER PRIMARY KEY, player TEXT, game TEXT, score INTEGER);
INSERT INTO arcade_scores (player, game, score) VALUES
  ('NeonNina', 'Galaxy Blaster', 98200),
  ('PixelPete', 'Galaxy Blaster', 91450),
  ('RetroRae', 'Maze Muncher', 87300),
  ('ByteBoss', 'Galaxy Blaster', 80010),
  ('JoyJules', 'Maze Muncher', 75600),
  ('CoinKai', 'Turbo Kart', 70250),
  ('LagLuna', 'Turbo Kart', 61900);
=== tests
code | Uses LIMIT | /\blimit\b/i
code | Uses OFFSET | /\boffset\b/i
result | Shows rows 3 to 5 | SELECT player, score FROM arcade_scores LIMIT 3 OFFSET 2;
