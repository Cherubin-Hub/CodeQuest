---
title: Sorting with ORDER BY
kind: theory_practice
---
=== theory
Without instructions, a database hands rows back in whatever order is convenient for it. To choose the order yourself, add `ORDER BY` at the end of the query, followed by the column to sort on:

```sql
SELECT name, kart
FROM racers
ORDER BY name;
```

```
name  | kart
------+--------------
Bolt  | Thunder Bug
Juno  | Pepper Rocket
Mags  | Silver Snail
Rosa  | Comet Zero
Tiko  | Mud Hopper
(5 rows)
```

The default direction is **ascending** (`ASC`): smallest number first, and text from A to Z. Writing `ORDER BY name ASC` means exactly the same thing.

`ORDER BY` comes **after** `WHERE` when you use both: first pick the rows, then line them up.
=== task
The `racers` table holds each driver's best lap time in seconds. Show the `name` and `best_lap` of every racer, from the **fastest** (smallest time) to the slowest.
=== hint
`ORDER BY best_lap` sorts from smallest to largest.
=== starter
-- Racers from fastest to slowest
SELECT name, best_lap
FROM racers;
=== solution
SELECT name, best_lap
FROM racers
ORDER BY best_lap;
=== setup
CREATE TABLE racers (id INTEGER PRIMARY KEY, name TEXT, kart TEXT, best_lap REAL);
INSERT INTO racers (name, kart, best_lap) VALUES
  ('Rosa', 'Comet Zero', 41.8),
  ('Bolt', 'Thunder Bug', 39.2),
  ('Tiko', 'Mud Hopper', 44.5),
  ('Juno', 'Pepper Rocket', 40.6),
  ('Mags', 'Silver Snail', 47.1);
=== tests
code | Uses ORDER BY | /order\s+by\s+best_lap/i
result | Fastest racer comes first | SELECT name, best_lap FROM racers ORDER BY best_lap;
columns | Shows name and best_lap | name, best_lap
