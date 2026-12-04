---
title: Removing Duplicates
kind: theory_practice
---
=== theory
Tables often repeat the same value many times. In a quest log, lots of quests happen in the same region. If you only want to know **which** values appear, add **`DISTINCT`** right after `SELECT`:

```sql
SELECT DISTINCT hero FROM quest_log;
```

Each hero now appears only once, no matter how many quests they did.

With several columns, `DISTINCT` removes rows where the **whole combination** repeats:

```sql
SELECT DISTINCT hero, region FROM quest_log;
```

Here `Cleo | Mistwood` shows once even though Cleo did two quests there, but `Aria | Mistwood` is a separate row.

The table for this lesson is `quest_log`.
=== task
From `quest_log`, list each `region` just once (one column, no duplicates).
=== hint
Put `DISTINCT` between `SELECT` and the column name.
=== starter
-- List every region once
SELECT region FROM quest_log;
=== solution
SELECT DISTINCT region FROM quest_log;
=== setup
CREATE TABLE quest_log (id INTEGER PRIMARY KEY, hero TEXT, quest TEXT, region TEXT);
INSERT INTO quest_log (hero, quest, region) VALUES
  ('Aria', 'Find the lost lantern', 'Mistwood'),
  ('Bram', 'Guard the bridge', 'Stonebridge'),
  ('Aria', 'Tame the ice wolf', 'Frostpeak'),
  ('Cleo', 'Collect moonberries', 'Mistwood'),
  ('Bram', 'Climb the glacier', 'Frostpeak'),
  ('Cleo', 'Rescue the goat', 'Mistwood'),
  ('Dax', 'Pick the vault lock', 'Stonebridge');
=== tests
code | Uses DISTINCT | /\bdistinct\b/i
rows | Each region appears once | SELECT DISTINCT region FROM quest_log;
columns | Returns only region | region
