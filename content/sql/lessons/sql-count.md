---
title: Counting Rows
kind: theory_practice
---
=== theory
So far every query returned one result row per table row. **Aggregate functions** are different: they squash many rows into a single answer. The first one is `COUNT`.

- `COUNT(*)` counts **every row**.
- `COUNT(column)` counts only the rows where that column is **not NULL**.

That difference is handy for spotting missing data:

```sql
SELECT COUNT(*) AS plants,
       COUNT(last_watered) AS watered
FROM houseplants;
```

```
plants | watered
-------+--------
6      | 4
(1 row)
```

Six plants, but only four have a watering date, so two are probably thirsty! You can also add a `WHERE` clause: it filters the rows first, and `COUNT` counts what's left.
=== task
The `sign_ups` table lists players who joined a summer tournament. Some never entered a team name, so their `team` is `NULL`.

Looking **only at the `Pro` division**, return one row with two columns, in this order:

1. the number of Pro sign-ups, named `players`
2. how many of them have a team, named `with_team`
=== hint
`COUNT(*)` and `COUNT(team)`, with `WHERE division = 'Pro'`.
=== starter
-- Count the Pro sign-ups
SELECT *
FROM sign_ups;
=== solution
SELECT COUNT(*) AS players,
       COUNT(team) AS with_team
FROM sign_ups
WHERE division = 'Pro';
=== setup
CREATE TABLE sign_ups (id INTEGER PRIMARY KEY, gamer_tag TEXT, team TEXT, division TEXT);
INSERT INTO sign_ups (gamer_tag, team, division) VALUES
  ('PixelPanda', 'Byte Club', 'Pro'),
  ('LagWizard', NULL, 'Rookie'),
  ('NovaKick', 'Byte Club', 'Rookie'),
  ('Glitchy', NULL, 'Pro'),
  ('MossyRock', 'Turtle Power', 'Rookie'),
  ('ZapZap', 'Turtle Power', 'Pro'),
  ('Quill', NULL, 'Pro'),
  ('Sprocket', 'Byte Club', 'Pro');
=== tests
code | Uses COUNT(*) | /count\s*\(\s*\*\s*\)/i
code | Counts the team column | /count\s*\(\s*team\s*\)/i
code | Filters with WHERE | /\bwhere\b/i
result | Returns 5 Pro players, 3 with a team | SELECT COUNT(*), COUNT(team) FROM sign_ups WHERE division = 'Pro';
columns | Names the columns players and with_team | players, with_team
