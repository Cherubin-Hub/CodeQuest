---
title: Matching Patterns with LIKE
kind: theory_practice
---
=== theory
Sometimes you only remember *part* of a value. `LIKE` lets you search text with a pattern instead of an exact match. Inside the pattern, `%` stands for **any number of characters** (even none).

| Pattern | Matches text that... |
|---|---|
| `'Pothos%'` | starts with Pothos |
| `'%Fern'` | ends with Fern |
| `'%leaf%'` | contains leaf anywhere |

```sql
SELECT name
FROM plants
WHERE name LIKE '%Fern';
```

```
name
---------------
Boston Fern
Maidenhair Fern
(2 rows)
```

Good to know: in SQLite, `LIKE` ignores upper and lower case for plain letters, so `'%fern'` finds `Boston Fern` too.
=== task
Using the `plants` table, show the `name` and `room` of every plant whose name contains the text `Plant` anywhere (even inside a longer word).
=== hint
Put `%` on both sides of the word: `WHERE name LIKE '%Plant%'`.
=== starter
-- Find the plants with "Plant" in their name
=== solution
SELECT name, room
FROM plants
WHERE name LIKE '%Plant%';
=== setup
CREATE TABLE plants (id INTEGER PRIMARY KEY, name TEXT, room TEXT, water_days INTEGER);
INSERT INTO plants (name, room, water_days) VALUES
  ('Golden Pothos', 'Kitchen', 7),
  ('Snake Plant', 'Bedroom', 14),
  ('Boston Fern', 'Bathroom', 3),
  ('Spider Plant', 'Office', 5),
  ('Bird of Paradise', 'Living Room', 6),
  ('Maidenhair Fern', 'Bathroom', 2),
  ('Plantain Lily', 'Balcony', 4);
=== tests
code | Uses LIKE | /\blike\b/i
nocode | Doesn't hard-code plant names | /'(Snake|Spider) Plant'/i
result | Finds the three matching plants | SELECT name, room FROM plants WHERE name LIKE '%Plant%';
columns | Shows name and room | name, room
