---
title: Biggest First with DESC
kind: theory_practice
---
=== theory
Ascending order is great for lap times, but for high scores you want the **biggest** number on top. Add `DESC` (short for *descending*) after the column:

```sql
SELECT player, score
FROM high_scores
ORDER BY score DESC;
```

Now the highest score leads the list and the lowest comes last.

`DESC` works on text too: `ORDER BY player DESC` lists names from Z to A.

A quick reminder of where everything goes:

```sql
SELECT ...
FROM ...
WHERE ...
ORDER BY ... DESC;
```
=== task
Using the `high_scores` table, show the `player` and `score` of every entry, with the **highest** score first.
=== hint
Put `DESC` right after the column name in `ORDER BY`.
=== starter
-- Leaderboard: highest score first
=== solution
SELECT player, score
FROM high_scores
ORDER BY score DESC;
=== setup
CREATE TABLE high_scores (id INTEGER PRIMARY KEY, player TEXT, game TEXT, score INTEGER);
INSERT INTO high_scores (player, game, score) VALUES
  ('ZIP', 'Galaxy Raiders', 18400),
  ('MOX', 'Galaxy Raiders', 25150),
  ('KAI', 'Galaxy Raiders', 9900),
  ('BEA', 'Galaxy Raiders', 31275),
  ('LOU', 'Galaxy Raiders', 22010),
  ('REN', 'Galaxy Raiders', 14600);
=== tests
code | Sorts descending | /order\s+by\s+score\s+desc/i
result | Highest score comes first | SELECT player, score FROM high_scores ORDER BY score DESC;
columns | Shows player and score | player, score
