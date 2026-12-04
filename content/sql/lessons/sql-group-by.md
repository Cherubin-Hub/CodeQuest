---
title: Grouping Rows
kind: theory_practice
---
=== theory
Aggregates so far gave one answer for the whole table. `GROUP BY` splits the rows into **groups** that share a value, then runs the aggregates once per group:

```sql
SELECT hero, COUNT(*) AS items
FROM loot
GROUP BY hero;
```

Think of it as sorting loot into a pile for each hero, then counting each pile:

```
hero  | items
------+------
Aria  | 3
Bram  | 2
(2 rows)
```

The rule of thumb: every column in your `SELECT` should either be in the `GROUP BY` or be inside an aggregate. `hero` is grouped, and `COUNT(*)` is an aggregate, so this works.

The order of clauses is `SELECT ... FROM ... WHERE ... GROUP BY ... ORDER BY ...`. You can sort by an aggregate's alias too, like `ORDER BY items DESC`.
=== task
The `loot` table lists treasure found on a dungeon run. For each `hero`, show three columns, in this order:

1. `hero`
2. how many items they found, named `items`
3. the total `gold_value` of their items, named `total_gold`

Sort by `total_gold` from highest to lowest.
=== hint
`SELECT hero, COUNT(*) AS items, SUM(gold_value) AS total_gold FROM loot GROUP BY hero`, then add `ORDER BY`.
=== starter
-- Total up each hero's loot
SELECT hero, item, gold_value
FROM loot;
=== solution
SELECT hero,
       COUNT(*) AS items,
       SUM(gold_value) AS total_gold
FROM loot
GROUP BY hero
ORDER BY total_gold DESC;
=== setup
CREATE TABLE loot (id INTEGER PRIMARY KEY, hero TEXT, item TEXT, gold_value INTEGER);
INSERT INTO loot (hero, item, gold_value) VALUES
  ('Aria', 'Moonstone ring', 120),
  ('Bram', 'Dented shield', 15),
  ('Cleo', 'Silver arrows', 60),
  ('Aria', 'Spell scroll', 45),
  ('Bram', 'Dragon tooth', 300),
  ('Cleo', 'Elven cloak', 210),
  ('Aria', 'Healing potion', 25),
  ('Cleo', 'Lucky coin', 5);
=== tests
code | Uses GROUP BY | /group\s+by\s+hero/i
result | Shows each hero's items and gold, richest first | SELECT hero, COUNT(*), SUM(gold_value) AS t FROM loot GROUP BY hero ORDER BY t DESC;
columns | Names the columns hero, items, total_gold | hero, items, total_gold
nocode | Doesn't type the totals by hand | /\b(315|275|190)\b/
