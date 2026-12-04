## CREATE TABLE
```sql
CREATE TABLE plants (
  name TEXT,
  species TEXT,
  water_days INTEGER
);
CREATE TABLE IF NOT EXISTS plants (...);  -- no error if it exists
```
A new table starts empty: columns, no rows.

## Data types
| Type | Holds | Example |
|---|---|---|
| `INTEGER` | whole numbers | `7`, `-3` |
| `REAL` | decimals | `4.99` |
| `TEXT` | words | `'Latte'` |
| `BLOB` | raw bytes | images, files |
| `NULL` | no value | `NULL` |

SQLite is relaxed about types, but pick the right one anyway.

## Constraints
```sql
CREATE TABLE members (
  id INTEGER PRIMARY KEY,          -- unique row id, auto-numbered
  username TEXT NOT NULL UNIQUE,   -- required, no duplicates
  level INTEGER DEFAULT 1          -- used when no value is given
);
```

## ALTER TABLE
```sql
ALTER TABLE pets ADD COLUMN age INTEGER;         -- existing rows get NULL
ALTER TABLE pets RENAME COLUMN species TO kind;
ALTER TABLE pets RENAME TO animals;
ALTER TABLE pets DROP COLUMN age;
```

## DROP TABLE
```sql
DROP TABLE pets_backup;
DROP TABLE IF EXISTS pets_backup;  -- no error if already gone
```
Dropping deletes the table and all its rows. No undo!
