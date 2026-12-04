---
title: LEFT JOIN
kind: theory_practice
---
=== theory
An inner join hides rows without a partner. Sometimes those are exactly the rows you care about! A **LEFT JOIN** keeps *every* row from the left table (the one after `FROM`). When no match exists, the right table's columns are filled with `NULL`.

```sql
SELECT p.name, s.game
FROM players AS p
LEFT JOIN scores AS s ON s.player_id = p.id;
```

```
name | game
-----+-------------
Juno | Pac-Racer
Juno | Star Blaster
Tobi | NULL
```

Tobi hasn't played yet, but still shows up, with `NULL` for the game.

That `NULL` is a handy trick: to find rows with **no** match at all, keep only the ones where the right side came back empty.

```sql
WHERE s.id IS NULL
```

Remember, `= NULL` never works; always use `IS NULL`.
=== task
Find the players in `players` who have **no** rows in `scores`. Show only their `name`, sorted A to Z.
=== hint
`LEFT JOIN scores AS s ON s.player_id = p.id`, then `WHERE s.id IS NULL` and `ORDER BY p.name`.
=== starter
-- Which players have never posted a score?
=== solution
SELECT p.name
FROM players AS p
LEFT JOIN scores AS s ON s.player_id = p.id
WHERE s.id IS NULL
ORDER BY p.name;
=== setup
CREATE TABLE players (id INTEGER PRIMARY KEY, name TEXT);
INSERT INTO players (id, name) VALUES
  (1, 'Juno'),
  (2, 'Tobi'),
  (3, 'Lark'),
  (4, 'Pax'),
  (5, 'Wren');
CREATE TABLE scores (id INTEGER PRIMARY KEY, player_id INTEGER, game TEXT, points INTEGER);
INSERT INTO scores (id, player_id, game, points) VALUES
  (1, 1, 'Pac-Racer', 4200),
  (2, 1, 'Star Blaster', 3100),
  (3, 3, 'Pac-Racer', 5150),
  (4, 5, 'Block Drop', 2800),
  (5, 3, 'Block Drop', 3900);
=== tests
code | Uses LEFT JOIN | /left\s+(outer\s+)?join/i
code | Checks for missing matches with IS NULL | /is\s+null/i
nocode | Doesn't hard-code the names | /'(tobi|pax)'/i
result | Lists players with no scores | SELECT p.name FROM players AS p LEFT JOIN scores AS s ON s.player_id = p.id WHERE s.id IS NULL ORDER BY p.name;
