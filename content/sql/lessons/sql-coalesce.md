---
title: Filling Gaps with COALESCE
kind: theory_practice
---
=== theory
A result full of `NULL` can look a bit unfriendly. `COALESCE` swaps a missing value for something nicer. You give it a list of values and it returns the **first one that isn't NULL**:

```sql
SELECT title, COALESCE(featuring, 'Solo') AS featuring
FROM playlist;
```

If `featuring` has a name, you get that name. If it's `NULL`, you get `'Solo'` instead. The table itself doesn't change; only the result does.

SQLite also has `IFNULL(value, fallback)`, which does the same job for exactly two values. `COALESCE` is the standard name and can take as many values as you like: `COALESCE(a, b, 'none')` tries `a`, then `b`, then falls back to `'none'`.

Give the column an alias with `AS`, otherwise its name is the whole expression.
=== task
Using the `playlist` table, show each song's `title` and `featuring` artist. When `featuring` is missing, show `Solo` instead. Name the second column `featuring`.
=== hint
`COALESCE(featuring, 'Solo') AS featuring`
=== starter
-- Show title and featuring, with 'Solo' instead of NULL
SELECT title, featuring
FROM playlist;
=== solution
SELECT title, COALESCE(featuring, 'Solo') AS featuring
FROM playlist;
=== setup
CREATE TABLE playlist (id INTEGER PRIMARY KEY, title TEXT, artist TEXT, featuring TEXT, minutes REAL);
INSERT INTO playlist (title, artist, featuring, minutes) VALUES
  ('Midnight Arcade', 'The Pixels', NULL, 3.5),
  ('Coffee Clouds', 'Luna Vale', 'Kai Rivers', 4.1),
  ('Paper Boats', 'Sunny Hollow', NULL, 2.9),
  ('Neon Rain', 'The Pixels', 'Mo Static', 3.8),
  ('Slow Sunday', 'Luna Vale', NULL, 5.2);
=== tests
code | Uses COALESCE or IFNULL | /\b(coalesce|ifnull)\s*\(/i
result | Replaces missing values with Solo | SELECT title, COALESCE(featuring, 'Solo') FROM playlist;
columns | Columns are title and featuring | title, featuring
