---
title: Changing and Dropping Tables
kind: theory_practice
---
=== theory
Plans change, and tables can change with them. `ALTER TABLE` reshapes a table that already exists:

```sql
-- add a new column at the end
ALTER TABLE robots ADD COLUMN battery INTEGER;

-- rename a column
ALTER TABLE robots RENAME COLUMN model TO series;

-- rename the whole table
ALTER TABLE robots RENAME TO droids;
```

Rows already in the table get `NULL` in a newly added column (or its `DEFAULT`, if you give one).

When a table isn't needed at all any more, `DROP TABLE` deletes it, rows and all:

```sql
DROP TABLE IF EXISTS old_robots;
```

`IF EXISTS` avoids an error if the table is already gone. Be careful: dropping a table can't be undone!
=== task
This lesson has two tables: `pets` and `pets_backup` (check the **Tables** tab). Write three statements:

1. Add a column `age` of type `INTEGER` to `pets`.
2. Rename the `species` column of `pets` to `kind`.
3. Drop the `pets_backup` table.
=== hint
`ALTER TABLE pets ADD COLUMN age INTEGER;`, then `ALTER TABLE pets RENAME COLUMN species TO kind;`, then `DROP TABLE ...;`.
=== starter
-- 1. Add the age column

-- 2. Rename species to kind

-- 3. Drop pets_backup
=== solution
ALTER TABLE pets ADD COLUMN age INTEGER;
ALTER TABLE pets RENAME COLUMN species TO kind;
DROP TABLE pets_backup;

SELECT * FROM pets;
=== setup
CREATE TABLE pets (id INTEGER PRIMARY KEY, name TEXT, species TEXT);
INSERT INTO pets (name, species) VALUES
  ('Mochi', 'cat'),
  ('Pickle', 'hamster'),
  ('Biscuit', 'dog');
CREATE TABLE pets_backup (id INTEGER, name TEXT, species TEXT);
INSERT INTO pets_backup VALUES (1, 'Mochi', 'cat');
=== tests
expr | pets has an INTEGER age column | SELECT COUNT(*) FROM pragma_table_info('pets') WHERE name = 'age' AND type = 'INTEGER'
expr | species was renamed to kind | SELECT (SELECT COUNT(*) FROM pragma_table_info('pets') WHERE name = 'kind') = 1 AND (SELECT COUNT(*) FROM pragma_table_info('pets') WHERE name = 'species') = 0
expr | The pets keep their data | SELECT COUNT(*) = 3 AND SUM(kind = 'hamster' AND name = 'Pickle') = 1 FROM pets
expr | pets_backup is gone | SELECT COUNT(*) = 0 FROM sqlite_master WHERE type = 'table' AND name = 'pets_backup'
