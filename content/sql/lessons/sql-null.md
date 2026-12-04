---
title: Missing Values with NULL
kind: theory_practice
---
=== theory
Not every cell has a value. When something is unknown or simply missing, the database stores **NULL**. It's not zero and not empty text: it means "nothing here".

In the `shelter_pets` table, `adopter` is `NULL` for pets still waiting for a home. You might try `WHERE adopter = NULL`, but that never matches anything! NULL isn't equal to anything, not even another NULL, so the comparison is never true.

Instead, use the special checks `IS NULL` and `IS NOT NULL`:

```sql
SELECT name, adopter
FROM shelter_pets
WHERE adopter IS NOT NULL;
```

```
name    | adopter
--------+--------
Biscuit | Priya
Waffles | Tom
(2 rows)
```

That lists only the pets that already found a family.
=== task
Using the `shelter_pets` table, show the `name` and `species` of every pet that has **no** adopter yet.
=== hint
Use `WHERE adopter IS NULL`, not `= NULL`.
=== starter
-- Which pets are still waiting for a home?
=== solution
SELECT name, species
FROM shelter_pets
WHERE adopter IS NULL;
=== setup
CREATE TABLE shelter_pets (id INTEGER PRIMARY KEY, name TEXT, species TEXT, age INTEGER, adopter TEXT);
INSERT INTO shelter_pets (name, species, age, adopter) VALUES
  ('Biscuit', 'Dog', 3, 'Priya'),
  ('Pepper', 'Cat', 2, NULL),
  ('Noodle', 'Rabbit', 1, NULL),
  ('Waffles', 'Dog', 5, 'Tom'),
  ('Sprout', 'Guinea Pig', 2, NULL);
=== tests
code | Uses IS NULL | /\bis\s+null\b/i
nocode | Doesn't use = NULL | /=\s*null/i
result | Finds the three waiting pets | SELECT name, species FROM shelter_pets WHERE adopter IS NULL;
columns | Shows name and species | name, species
