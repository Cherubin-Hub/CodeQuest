---
title: Tables That Point at Each Other
kind: theory_practice
---
=== theory
Real databases rarely keep everything in one giant table. Instead, they split data into several tables and **link** them with ids.

This lesson has two tables: `owners` and `pets`. Every owner has a unique `id` (its **primary key**). Each pet stores the id of its owner in an `owner_id` column. A column that holds another table's id is called a **foreign key**.

| pets.name | pets.owner_id | owners.id | owners.name |
|-----------|---------------|-----------|-------------|
| Mochi     | 1             | 1         | Leo         |
| Pickle    | 2             | 2         | Maya        |

Why bother? If Maya changes her phone number, you update **one** row in `owners` instead of every pet she owns. No copies, no mismatches.

Even before learning joins, you can follow a link by hand: look up the owner's id, then filter on the foreign key.

```sql
SELECT name FROM pets WHERE owner_id = 1;
```
=== task
In the `owners` table, Maya has the id `2`. Show the `name` and `species` of every pet in `pets` whose `owner_id` is `2`, sorted by pet `name` (A to Z).
=== hint
Filter `pets` with `WHERE owner_id = 2`, then add `ORDER BY name`.
=== starter
-- Find Maya's pets
=== solution
SELECT name, species
FROM pets
WHERE owner_id = 2
ORDER BY name;
=== setup
CREATE TABLE owners (id INTEGER PRIMARY KEY, name TEXT, phone TEXT);
INSERT INTO owners (id, name, phone) VALUES
  (1, 'Leo', '555-0101'),
  (2, 'Maya', '555-0142'),
  (3, 'Sam', '555-0177');
CREATE TABLE pets (id INTEGER PRIMARY KEY, name TEXT, species TEXT, owner_id INTEGER);
INSERT INTO pets (id, name, species, owner_id) VALUES
  (1, 'Mochi', 'cat', 1),
  (2, 'Pickle', 'hamster', 2),
  (3, 'Biscuit', 'dog', 3),
  (4, 'Waffles', 'dog', 2),
  (5, 'Nori', 'cat', 1),
  (6, 'Bean', 'rabbit', 2);
=== tests
code | Filters on the owner_id foreign key | /owner_id/i
code | Sorts with ORDER BY | /order\s+by/i
result | Lists Maya's pets A to Z | SELECT name, species FROM pets WHERE owner_id = 2 ORDER BY name;
