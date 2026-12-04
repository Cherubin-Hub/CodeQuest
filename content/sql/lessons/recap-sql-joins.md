---
title: Recap: Joins
kind: mastery
---
=== theory
Quick recap of the chapter:

- A **foreign key** column stores another table's id.
- `JOIN ... ON` glues matching rows together; unmatched rows vanish.
- `LEFT JOIN` keeps every row on the left and fills missing matches with `NULL`.
- **Aliases** like `p` and `o` keep long queries short.
- Chain several `JOIN`s to cross more than two tables.

Joins also work with `GROUP BY`: `COUNT(v.id)` counts only real matches, so a pet with no visits gets `0`.
=== task
The vet clinic wants a visit report. Using `owners`, `pets` and `visits`, show three columns in this order: the owner's name as `owner`, the pet's name as `pet`, and how many visits that pet has had as `visits`. Include **every** pet, even those with zero visits. Sort by `visits` (highest first), then by `pet` (A to Z).
=== hint
Join `pets` to `owners`, then `LEFT JOIN visits`. Use `COUNT(v.id)`, `GROUP BY p.id`, and `ORDER BY visits DESC, pet`.
=== starter
-- owner | pet | visits
=== solution
SELECT o.name AS owner, p.name AS pet, COUNT(v.id) AS visits
FROM pets AS p
JOIN owners AS o ON p.owner_id = o.id
LEFT JOIN visits AS v ON v.pet_id = p.id
GROUP BY p.id
ORDER BY visits DESC, pet;
=== setup
CREATE TABLE owners (id INTEGER PRIMARY KEY, name TEXT);
INSERT INTO owners (id, name) VALUES
  (1, 'Hana'),
  (2, 'Felix'),
  (3, 'Gus');
CREATE TABLE pets (id INTEGER PRIMARY KEY, name TEXT, species TEXT, owner_id INTEGER);
INSERT INTO pets (id, name, species, owner_id) VALUES
  (1, 'Tofu', 'cat', 1),
  (2, 'Rocket', 'dog', 2),
  (3, 'Clover', 'rabbit', 1),
  (4, 'Ziggy', 'parrot', 3),
  (5, 'Pudding', 'dog', 3);
CREATE TABLE visits (id INTEGER PRIMARY KEY, pet_id INTEGER, reason TEXT);
INSERT INTO visits (id, pet_id, reason) VALUES
  (1, 2, 'vaccines'),
  (2, 1, 'checkup'),
  (3, 2, 'sore paw'),
  (4, 4, 'beak trim'),
  (5, 2, 'checkup'),
  (6, 1, 'dental');
=== tests
code | Uses LEFT JOIN | /left\s+(outer\s+)?join/i
columns | Columns are owner, pet, visits | owner, pet, visits
result | Every pet with its visit count, sorted | SELECT o.name AS owner, p.name AS pet, COUNT(v.id) AS visits FROM pets AS p JOIN owners AS o ON p.owner_id = o.id LEFT JOIN visits AS v ON v.pet_id = p.id GROUP BY p.id ORDER BY visits DESC, pet;
