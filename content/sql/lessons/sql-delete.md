---
title: Deleting Rows
kind: theory_practice
---
=== theory
Time to clean out the backpack. `DELETE FROM` removes whole rows:

```sql
DELETE FROM inbox
WHERE folder = 'spam';
```

`WHERE` decides which rows go. Any condition you know works here: `=`, `<`, `AND`, `IN`, `LIKE` and friends.

**The same warning as `UPDATE`, only stronger:** `DELETE FROM inbox;` with no `WHERE` empties the entire table, and there is no undo button. Before deleting, it is smart to run a `SELECT` with the same `WHERE` to preview exactly which rows will disappear:

```sql
SELECT * FROM inbox WHERE folder = 'spam';
```

Happy with the list? Swap `SELECT *` for `DELETE` and run it.

Note that `DELETE` removes rows but keeps the table itself. Removing the table is the job of `DROP TABLE`.
=== task
The `backpack` table is overflowing. Delete every item whose `value` is less than `5` (they're junk). Keep everything else.
=== hint
`DELETE FROM backpack WHERE value < 5;`
=== starter
-- Throw out the junk

SELECT * FROM backpack;
=== solution
DELETE FROM backpack
WHERE value < 5;

SELECT * FROM backpack;
=== setup
CREATE TABLE backpack (id INTEGER PRIMARY KEY, item TEXT, value INTEGER);
INSERT INTO backpack (item, value) VALUES
  ('Rusty Spoon', 1),
  ('Healing Potion', 25),
  ('Old Boot', 2),
  ('Silver Ring', 60),
  ('Pebble', 0),
  ('Map Fragment', 15),
  ('Bent Nail', 4);
=== tests
code | Uses DELETE with WHERE | /delete\s+from\s+backpack\s+where\b/i
expr | No junk is left | SELECT COUNT(*) = 0 FROM backpack WHERE value < 5
expr | The valuable items are all still there | SELECT COUNT(*) = 3 FROM backpack WHERE item IN ('Healing Potion', 'Silver Ring', 'Map Fragment')
expr | Exactly three items remain | SELECT COUNT(*) = 3 FROM backpack
