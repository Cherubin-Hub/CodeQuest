---
title: Recap: Arcade Night
kind: mastery
---
=== theory
Aggregates turn many rows into a summary:

- `COUNT(*)` counts rows, `COUNT(col)` skips NULLs.
- `SUM`, `AVG`, `MIN` and `MAX` do the maths (wrap `AVG` in `ROUND`).
- `GROUP BY` gives one summary row per group.
- `WHERE` filters rows before grouping; `HAVING` filters groups after.

Clause order: `SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT`.
=== task
The `arcade_plays` table logs every game played at last night's arcade party. Practice rounds (`practice = 1`) don't count. For each `game` with **at least 2** real plays, show:

1. `game`
2. the number of real plays, named `plays`
3. the best score, named `best`
4. the average score rounded to 1 decimal place, named `average`

Sort by `best` from highest to lowest.
=== hint
`WHERE practice = 0`, `GROUP BY game`, `HAVING COUNT(*) >= 2`, `ORDER BY best DESC`.
=== starter
-- Summarise arcade night
SELECT *
FROM arcade_plays;
=== solution
SELECT game,
       COUNT(*) AS plays,
       MAX(score) AS best,
       ROUND(AVG(score), 1) AS average
FROM arcade_plays
WHERE practice = 0
GROUP BY game
HAVING COUNT(*) >= 2
ORDER BY best DESC;
=== setup
CREATE TABLE arcade_plays (id INTEGER PRIMARY KEY, player TEXT, game TEXT, score INTEGER, practice INTEGER);
INSERT INTO arcade_plays (player, game, score, practice) VALUES
  ('Kit', 'Galaxy Blasters', 8200, 0),
  ('Rory', 'Pac-Pal', 3100, 0),
  ('Kit', 'Pac-Pal', 9900, 1),
  ('June', 'Galaxy Blasters', 7450, 0),
  ('Rory', 'Turbo Kart', 5600, 0),
  ('June', 'Pac-Pal', 4025, 0),
  ('Kit', 'Turbo Kart', 6100, 1),
  ('Rory', 'Galaxy Blasters', 9100, 0),
  ('June', 'Pinball Wizard', 12000, 0);
=== tests
code | Uses GROUP BY | /group\s+by/i
code | Uses HAVING | /\bhaving\b/i
result | Shows the right games, best first | SELECT game, COUNT(*), MAX(score) AS b, ROUND(AVG(score), 1) FROM arcade_plays WHERE practice = 0 GROUP BY game HAVING COUNT(*) >= 2 ORDER BY b DESC;
columns | Names the columns game, plays, best, average | game, plays, best, average
