---
title: Your First Table
kind: theory_practice
---
=== theory
Databases keep data in **tables**. A table looks a lot like a spreadsheet:

- each **column** has a name and holds one kind of information,
- each **row** is one record.

Open the **Tables** tab under the editor to see this lesson's `heroes` table. To read everything in it, use `*`, which means "every column":

```sql
SELECT * FROM heroes;
```

Read it out loud: *select every column from the heroes table*. `FROM` tells SQL which table to look in. The result lists every row in the table.
=== task
Show every column and every row of the `heroes` table.
=== hint
`SELECT *` picks all columns. Add `FROM` and the table name.
=== starter
-- Show the whole heroes table
=== solution
SELECT * FROM heroes;
=== setup
CREATE TABLE heroes (id INTEGER PRIMARY KEY, name TEXT, class TEXT, level INTEGER);
INSERT INTO heroes (name, class, level) VALUES
  ('Aria', 'Mage', 12),
  ('Bram', 'Knight', 9),
  ('Cleo', 'Archer', 15),
  ('Dax', 'Rogue', 7);
=== tests
code | Uses SELECT * | /select\s+\*/i
code | Reads from the heroes table | /from\s+heroes/i
result | Shows all four heroes | SELECT * FROM heroes;
columns | Has every column | id, name, class, level
