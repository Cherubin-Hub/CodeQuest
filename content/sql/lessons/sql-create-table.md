---
title: Creating a Table
kind: theory_practice
---
=== theory
So far you have read tables that already existed. Now you get to build your own! `CREATE TABLE` makes a brand-new, empty table. You give it a name, then list its columns inside parentheses, separated by commas:

```sql
CREATE TABLE snacks (
  name TEXT,
  crunchy INTEGER
);
```

Each column gets a **name** and a **type**: `TEXT` for words, `INTEGER` for whole numbers. (You will meet all the types in the next lesson.)

The new table has columns but no rows yet. You can still look at it:

```sql
SELECT * FROM snacks;
```

Because it is empty, the console just shows the column names. Filling tables with rows comes in the next chapter.
=== task
Create a table named `plants` with three columns, in this order:

1. `name` of type `TEXT`
2. `species` of type `TEXT`
3. `water_days` of type `INTEGER` (how many days between waterings)
=== hint
Start with `CREATE TABLE plants (` and list `name TEXT, species TEXT, water_days INTEGER`, then close the parenthesis and add `;`.
=== starter
-- Create the plants table below
=== solution
CREATE TABLE plants (
  name TEXT,
  species TEXT,
  water_days INTEGER
);

SELECT * FROM plants;
=== tests
code | Uses CREATE TABLE | /create\s+table/i
expr | The plants table exists | SELECT COUNT(*) FROM sqlite_master WHERE type = 'table' AND name = 'plants'
expr | It has exactly three columns | SELECT COUNT(*) = 3 FROM pragma_table_info('plants')
expr | Columns are name, species, water_days in that order | SELECT group_concat(name, ',') = 'name,species,water_days' FROM (SELECT name FROM pragma_table_info('plants') ORDER BY cid)
expr | Column types are TEXT, TEXT, INTEGER | SELECT COUNT(*) = 3 FROM pragma_table_info('plants') WHERE (name IN ('name', 'species') AND type = 'TEXT') OR (name = 'water_days' AND type = 'INTEGER')
