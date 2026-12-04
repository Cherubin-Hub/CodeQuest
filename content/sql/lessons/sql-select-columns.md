---
title: Choosing Columns
kind: theory_practice
---
=== theory
`SELECT *` grabs every column, but most of the time you only need a few. List the columns you want, separated by commas:

```sql
SELECT name, age FROM pets;
```

The result shows **only** those columns, in **the order you wrote them**. Swap the names and the columns swap too:

```sql
SELECT age, name FROM pets;
```

```
age | name
----+------
3   | Mochi
...
```

Picking just the columns you need keeps results short and easy to read, which matters a lot once tables grow to dozens of columns. This lesson uses a `pets` table; peek at it in the **Tables** tab.
=== task
From the `pets` table, show the `name` and `species` columns, in that order.
=== hint
Write both column names after `SELECT`, separated by a comma, then `FROM pets`.
=== starter
-- Show each pet's name and species
SELECT * FROM pets;
=== solution
SELECT name, species FROM pets;
=== setup
CREATE TABLE pets (id INTEGER PRIMARY KEY, name TEXT, species TEXT, age INTEGER, mood TEXT);
INSERT INTO pets (name, species, age, mood) VALUES
  ('Mochi', 'Cat', 3, 'sleepy'),
  ('Biscuit', 'Dog', 5, 'playful'),
  ('Pickle', 'Turtle', 12, 'calm'),
  ('Ziggy', 'Parrot', 2, 'chatty'),
  ('Nugget', 'Hamster', 1, 'curious');
=== tests
code | Reads from pets | /from\s+pets/i
nocode | Doesn't use SELECT * | /select\s+\*/i
result | Shows name then species | SELECT name, species FROM pets;
columns | Exactly name and species | name, species
