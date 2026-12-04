---
title: Shouting and Measuring Text
kind: theory_practice
---
=== theory
SQL comes with built-in **functions**: little helpers that take a value in parentheses and hand back a new one. Three handy ones for text:

| Function | What it does | Example | Result |
|---|---|---|---|
| `UPPER(x)` | all capitals | `UPPER('mochi')` | `MOCHI` |
| `LOWER(x)` | all small letters | `LOWER('BISCUIT')` | `biscuit` |
| `LENGTH(x)` | number of characters | `LENGTH('Pip')` | `3` |

You can use a function anywhere you'd write a column, and give the new column a friendly name with `AS`:

```sql
SELECT name, LENGTH(name) AS letters
FROM pets;
```

```
name    | letters
--------+--------
Mochi   | 5
Pip     | 3
(2 rows)
```

Functions never change the data stored in the table. They only change what your query shows.
=== task
The `pets` table lists the animals at a pet hotel. Show three columns, in this order:

1. `name`
2. the `species` in capital letters, named `species`
3. the number of characters in the name, named `name_length`
=== hint
Use `UPPER(species) AS species` and `LENGTH(name) AS name_length`.
=== starter
-- Show name, UPPER species and name length
SELECT name, species
FROM pets;
=== solution
SELECT name, UPPER(species) AS species, LENGTH(name) AS name_length
FROM pets;
=== setup
CREATE TABLE pets (id INTEGER PRIMARY KEY, name TEXT, species TEXT, age INTEGER);
INSERT INTO pets (name, species, age) VALUES
  ('Mochi', 'cat', 3),
  ('Biscuit', 'dog', 5),
  ('Pip', 'hamster', 1),
  ('Sir Waddles', 'duck', 2),
  ('Juniper', 'rabbit', 4);
=== tests
code | Uses UPPER | /\bupper\s*\(/i
code | Uses LENGTH | /\blength\s*\(/i
result | Shows name, loud species and name length | SELECT name, UPPER(species), LENGTH(name) FROM pets;
columns | Uses the right column names | name, species, name_length
