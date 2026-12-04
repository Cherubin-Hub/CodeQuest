---
title: Constraints
kind: theory_practice
---
=== theory
**Constraints** are rules a column must follow. The database checks them for you and refuses data that breaks them. Write them after the column's type:

| Constraint | Rule |
|---|---|
| `PRIMARY KEY` | identifies each row; no two rows share it |
| `NOT NULL` | the column must always have a value |
| `UNIQUE` | no two rows may have the same value |
| `DEFAULT x` | if no value is given, use `x` |

```sql
CREATE TABLE badges (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL UNIQUE,
  points INTEGER DEFAULT 10
);
```

An `INTEGER PRIMARY KEY` is special in SQLite: if you leave it out when adding a row, the database fills in the next number (1, 2, 3...) for you.

You can stack several constraints on one column, like `NOT NULL UNIQUE` above.
=== task
Finish the `members` table for a gaming club so its columns have these rules (keep the order):

1. `id`: `INTEGER`, the `PRIMARY KEY`
2. `username`: `TEXT`, must be `NOT NULL` and `UNIQUE`
3. `level`: `INTEGER` with a `DEFAULT` of `1`
=== hint
Write each constraint right after the type: `username TEXT NOT NULL UNIQUE`, `level INTEGER DEFAULT 1`.
=== starter
CREATE TABLE members (
  id INTEGER,
  username TEXT,
  level INTEGER
);
=== solution
CREATE TABLE members (
  id INTEGER PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  level INTEGER DEFAULT 1
);

SELECT * FROM members;
=== tests
expr | id is the INTEGER primary key | SELECT pk = 1 AND type = 'INTEGER' FROM pragma_table_info('members') WHERE name = 'id'
expr | username is TEXT and NOT NULL | SELECT "notnull" = 1 AND type = 'TEXT' FROM pragma_table_info('members') WHERE name = 'username'
expr | username is UNIQUE | SELECT COUNT(*) FROM pragma_index_list('members') AS il, pragma_index_info(il.name) AS ii WHERE il."unique" = 1 AND ii.name = 'username'
expr | level is INTEGER and defaults to 1 | SELECT dflt_value = '1' AND type = 'INTEGER' FROM pragma_table_info('members') WHERE name = 'level'
