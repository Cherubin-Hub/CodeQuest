---
title: IN with a Subquery
kind: theory_practice
---
=== theory
You already know `IN` with a list you type yourself: `WHERE id IN (1, 4, 7)`. The list can also come from a **subquery** that returns a whole column of values:

```sql
SELECT name
FROM heroes
WHERE id IN (SELECT hero_id FROM loot WHERE rarity = 'epic');
```

Step by step:

1. The inner query collects every `hero_id` that owns an epic item, for example `2, 5, 2`.
2. The outer query keeps heroes whose `id` is in that list.

A nice bonus: even if a hero owns three epic items, they still appear only **once**, because `IN` just asks "is it in the list?". With a join you'd get one row per item.

Flip it with `NOT IN` to find heroes who *don't* appear in the list. (Careful: if the subquery's column contains a `NULL`, `NOT IN` matches nothing, so filter those out first.)
=== task
Show the `name` of every hero in `heroes` who owns at least one item with `rarity` `'legendary'` in the `loot` table. Use `IN` with a subquery, and sort by name (A to Z).
=== hint
`WHERE id IN (SELECT hero_id FROM loot WHERE rarity = 'legendary')`, then `ORDER BY name`.
=== starter
-- Which heroes carry legendary loot?
=== solution
SELECT name
FROM heroes
WHERE id IN (SELECT hero_id FROM loot WHERE rarity = 'legendary')
ORDER BY name;
=== setup
CREATE TABLE heroes (id INTEGER PRIMARY KEY, name TEXT, class TEXT);
INSERT INTO heroes (id, name, class) VALUES
  (1, 'Selene', 'Mage'),
  (2, 'Garrick', 'Knight'),
  (3, 'Pippa', 'Bard'),
  (4, 'Thorne', 'Ranger'),
  (5, 'Ashby', 'Rogue');
CREATE TABLE loot (id INTEGER PRIMARY KEY, hero_id INTEGER, item TEXT, rarity TEXT);
INSERT INTO loot (id, hero_id, item, rarity) VALUES
  (1, 2, 'Sunforged Blade', 'legendary'),
  (2, 1, 'Moonstone Ring', 'rare'),
  (3, 4, 'Whisperwind Bow', 'legendary'),
  (4, 3, 'Lucky Lute', 'common'),
  (5, 2, 'Dragonscale Shield', 'legendary'),
  (6, 5, 'Shadow Cloak', 'rare'),
  (7, 1, 'Starfall Staff', 'legendary');
=== tests
code | Uses IN with a subquery | /\bin\s*\(\s*select\b/i
nocode | Doesn't hard-code hero names | /'(selene|garrick|thorne)'/i
result | Heroes with legendary loot, A to Z | SELECT name FROM heroes WHERE id IN (SELECT hero_id FROM loot WHERE rarity = 'legendary') ORDER BY name;
