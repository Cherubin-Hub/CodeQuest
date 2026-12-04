---
title: Filtering with WHERE
kind: theory_practice
---
=== theory
So far every query returned **all** the rows. To keep only the rows you care about, add a **`WHERE`** clause after `FROM`:

```sql
SELECT item, value
FROM loot
WHERE rarity = 'rare';
```

SQL checks the condition on every row and keeps only the ones where it's true. Everything else is filtered out.

- Compare text in **single quotes**: `WHERE rarity = 'rare'`.
- Compare numbers without quotes: `WHERE weight = 3`.
- A single `=` means "is equal to" (no `==` needed).

The order of clauses matters: `SELECT` ... `FROM` ... `WHERE` ..., and later `LIMIT` comes last. Check the `loot` table in the **Tables** tab before you start.
=== task
From the `loot` table, show **every column** for the items whose `rarity` is `epic`.
=== hint
`SELECT * FROM loot WHERE rarity = '...';`
=== starter
-- Show only the epic loot
SELECT * FROM loot;
=== solution
SELECT *
FROM loot
WHERE rarity = 'epic';
=== setup
CREATE TABLE loot (id INTEGER PRIMARY KEY, item TEXT, rarity TEXT, value INTEGER, weight INTEGER);
INSERT INTO loot (item, rarity, value, weight) VALUES
  ('Rusty Dagger', 'common', 5, 2),
  ('Dragonscale Shield', 'epic', 900, 8),
  ('Healing Herb', 'common', 3, 1),
  ('Storm Bow', 'rare', 320, 4),
  ('Crown of Echoes', 'epic', 1500, 3),
  ('Silver Ring', 'rare', 210, 1);
=== tests
code | Uses WHERE | /\bwhere\b/i
nocode | Doesn't hard-code item names | /Dragonscale|Echoes/i
result | Shows only the epic items | SELECT * FROM loot WHERE rarity = 'epic';
