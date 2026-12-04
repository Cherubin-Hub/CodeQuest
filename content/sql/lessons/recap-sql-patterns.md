---
title: Recap: Loot Hunt
kind: mastery
---
=== theory
Quick recap of this chapter:

- `LIKE` with `%` matches any number of characters, and `_` matches exactly one. SQLite's `LIKE` ignores case for plain letters.
- `NULL` means "no value". Test it with `IS NULL` / `IS NOT NULL`, never `= NULL`.
- `COALESCE(value, fallback)` (or `IFNULL`) replaces NULL in the result.

Time to combine them on the guild's `loot` table!
=== task
Using the `loot` table, find every item whose `name` contains `Sword` **and** that has an `enchant` (enchant is not NULL).

Show two columns: `name`, and `owner`, where a missing owner is shown as `Unclaimed`. Name the second column `owner`.
=== hint
`WHERE name LIKE '%Sword%' AND enchant IS NOT NULL`, and `COALESCE(owner, 'Unclaimed') AS owner` in the SELECT list.
=== starter
-- Enchanted swords and who owns them
=== solution
SELECT name, COALESCE(owner, 'Unclaimed') AS owner
FROM loot
WHERE name LIKE '%Sword%'
  AND enchant IS NOT NULL;
=== setup
CREATE TABLE loot (id INTEGER PRIMARY KEY, name TEXT, slot TEXT, owner TEXT, enchant TEXT);
INSERT INTO loot (name, slot, owner, enchant) VALUES
  ('Iron Sword', 'hand', 'Bram', 'Sharpness'),
  ('Shadow Sword', 'hand', NULL, 'Stealth'),
  ('Swordfish Charm', 'neck', 'Aria', NULL),
  ('Oak Shield', 'hand', NULL, 'Sturdy'),
  ('Crystal Sword', 'hand', NULL, NULL),
  ('Rusty Sword', 'hand', 'Dax', 'Lucky'),
  ('Fire Ring', 'finger', 'Cleo', 'Blaze');
=== tests
code | Uses LIKE | /\blike\b/i
code | Checks for NULL with IS NOT NULL | /\bis\s+not\s+null\b/i
result | Lists the enchanted swords with owners | SELECT name, COALESCE(owner, 'Unclaimed') FROM loot WHERE name LIKE '%Sword%' AND enchant IS NOT NULL;
columns | Columns are name and owner | name, owner
