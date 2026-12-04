---
title: Joining Three Tables
kind: theory_practice
---
=== theory
Some links need a table in the middle. An adventurer can finish many quests, and a quest can be finished by many adventurers. So a third table, `completions`, stores pairs of ids: *who* finished *what*.

| completions.id | adventurer_id | quest_id |
|----------------|---------------|----------|
| 1              | 2             | 3        |

To turn those ids into names, just chain joins. Each new `JOIN` gets its own `ON`:

```sql
SELECT a.name, q.title
FROM completions AS c
JOIN adventurers AS a ON c.adventurer_id = a.id
JOIN quests AS q ON c.quest_id = q.id;
```

SQL joins `completions` to `adventurers` first, then joins that result to `quests`. You can keep going like this for four, five or more tables. Aliases really earn their keep here!
=== task
Show who completed which quest. Return three columns in this order: the adventurer's `name`, the quest's `title` and the quest's `reward`. Sort by adventurer name, then by quest title (both A to Z).
=== hint
Start `FROM completions AS c`, join `adventurers AS a` and `quests AS q`, then `ORDER BY a.name, q.title`.
=== starter
SELECT adventurer_id, quest_id
FROM completions;
=== solution
SELECT a.name, q.title, q.reward
FROM completions AS c
JOIN adventurers AS a ON c.adventurer_id = a.id
JOIN quests AS q ON c.quest_id = q.id
ORDER BY a.name, q.title;
=== setup
CREATE TABLE adventurers (id INTEGER PRIMARY KEY, name TEXT);
INSERT INTO adventurers (id, name) VALUES
  (1, 'Ivy'),
  (2, 'Rook'),
  (3, 'Moss');
CREATE TABLE quests (id INTEGER PRIMARY KEY, title TEXT, reward INTEGER);
INSERT INTO quests (id, title, reward) VALUES
  (1, 'Rescue the Cat', 20),
  (2, 'Slay the Slime', 35),
  (3, 'Map the Caves', 50);
CREATE TABLE completions (id INTEGER PRIMARY KEY, adventurer_id INTEGER, quest_id INTEGER);
INSERT INTO completions (id, adventurer_id, quest_id) VALUES
  (1, 2, 3),
  (2, 1, 1),
  (3, 3, 2),
  (4, 2, 1),
  (5, 1, 3),
  (6, 3, 3);
=== tests
code | Joins twice | /join[\s\S]+join/i
result | Name, title and reward, sorted | SELECT a.name, q.title, q.reward FROM completions AS c JOIN adventurers AS a ON c.adventurer_id = a.id JOIN quests AS q ON c.quest_id = q.id ORDER BY a.name, q.title;
columns | Returns name, title and reward | name, title, reward
