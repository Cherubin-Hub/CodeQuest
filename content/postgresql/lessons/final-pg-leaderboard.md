---
title: Final Challenge: Game Leaderboard
kind: mastery
xp: 25
gems: 5
---
=== theory
A classic interview and real-world problem: **top N per group**. You can't use a window function in `WHERE`, because windows run after filtering. So rank in a CTE, then filter the CTE:
```sql
WITH ranked AS (
  SELECT ..., ROW_NUMBER() OVER (PARTITION BY group_col ORDER BY score DESC) AS pos
  FROM ...
)
SELECT * FROM ranked WHERE pos <= 3;
```
Pick the ranking function carefully. `ROW_NUMBER` always gives exactly N rows per group, while `RANK` / `DENSE_RANK` include everyone tied at the cut-off.
=== task
Each player can play a game many times. Build the leaderboard:
1. Use each player's **best** score per game (one row per player and game).
2. Rank players within each game by that best score, highest first, with `DENSE_RANK` (ties share a place).
3. Keep places 1 and 2 only.

Return `game`, `place`, `player` (the player's `name`) and `best`, ordered by `game`, `place`, `player`.
=== hint
CTE 1: `SELECT game, player_id, MAX(score) AS best FROM scores GROUP BY game, player_id`. CTE 2: add `DENSE_RANK() OVER (PARTITION BY game ORDER BY best DESC) AS place`. Then join to `players` and filter `WHERE place <= 2`.
=== starter
-- game | place | player | best
=== solution
WITH best_scores AS (
  SELECT game, player_id, MAX(score) AS best
  FROM scores
  GROUP BY game, player_id
),
ranked AS (
  SELECT game, player_id, best,
         DENSE_RANK() OVER (PARTITION BY game ORDER BY best DESC) AS place
  FROM best_scores
)
SELECT r.game, r.place, p.name AS player, r.best
FROM ranked r
JOIN players p ON p.id = r.player_id
WHERE r.place <= 2
ORDER BY r.game, r.place, player;
=== setup
CREATE TABLE players (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
);
INSERT INTO players (name) VALUES ('Aiko'), ('Bruno'), ('Chloe'), ('Dario'), ('Esme');
CREATE TABLE scores (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  player_id INTEGER NOT NULL REFERENCES players (id),
  game TEXT NOT NULL,
  score INTEGER NOT NULL
);
INSERT INTO scores (player_id, game, score) VALUES
  (1, 'tetris', 820), (1, 'tetris', 990), (2, 'tetris', 990), (3, 'tetris', 760), (4, 'tetris', 940),
  (1, 'pacman', 3100), (3, 'pacman', 4200), (3, 'pacman', 3900), (5, 'pacman', 4200), (2, 'pacman', 2800), (4, 'pacman', 4000);
=== tests
code | Uses DENSE_RANK() OVER | /dense_rank\s*\(\s*\)\s*over/i
code | Uses a CTE | /\bwith\b/i
columns | Columns are game, place, player, best | game, place, player, best
result | Top two places per game, ties shared | SELECT * FROM (VALUES ('pacman', 1, 'Chloe', 4200), ('pacman', 1, 'Esme', 4200), ('pacman', 2, 'Dario', 4000), ('tetris', 1, 'Aiko', 990), ('tetris', 1, 'Bruno', 990), ('tetris', 2, 'Dario', 940)) AS t(game, place, player, best);
