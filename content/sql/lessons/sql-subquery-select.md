---
title: Subqueries in SELECT
kind: theory_practice
---
=== theory
A single-value subquery can also sit in the **SELECT list**, as one of the columns. It's calculated once and the same value is shown next to every row, which makes it easy to compare each row with the whole table:

```sql
SELECT name, stock,
       (SELECT SUM(stock) FROM plants) AS total_stock
FROM plants;
```

```
name     | stock | total_stock
---------+-------+------------
Fern     | 4     | 20
Cactus   | 10    | 20
Monstera | 6     | 20
```

You can also do math with it. To show each plant's share of all the stock as a percentage:

```sql
SELECT name,
       ROUND(stock * 100.0 / (SELECT SUM(stock) FROM plants), 1) AS share
FROM plants;
```

Note the `100.0`: it keeps the division from being cut down to a whole number.
=== task
The `songs` table is a road-trip playlist. Show three columns in this order: `title`, `seconds`, and each song's share of the whole playlist's length as a percentage, rounded to 1 decimal place and named `share`. Keep the table's original order (by `id`).
=== hint
`ROUND(seconds * 100.0 / (SELECT SUM(seconds) FROM songs), 1) AS share`, and `ORDER BY id`.
=== starter
SELECT title, seconds
FROM songs;
=== solution
SELECT title, seconds,
       ROUND(seconds * 100.0 / (SELECT SUM(seconds) FROM songs), 1) AS share
FROM songs
ORDER BY id;
=== setup
CREATE TABLE songs (id INTEGER PRIMARY KEY, title TEXT, artist TEXT, seconds INTEGER);
INSERT INTO songs (id, title, artist, seconds) VALUES
  (1, 'Highway Sunrise', 'The Odometers', 214),
  (2, 'Gas Station Snacks', 'Mild Salsa', 158),
  (3, 'Windows Down', 'Lumen Bay', 245),
  (4, 'Are We There Yet', 'Backseat Choir', 187),
  (5, 'Exit 42', 'The Odometers', 196);
=== tests
code | Uses a subquery inside the SELECT list | /select[\s\S]*\(\s*select\s+sum\s*\([\s\S]*from\s+songs/i
columns | Columns are title, seconds, share | title, seconds, share
result | Each song's share of the playlist | SELECT title, seconds, ROUND(seconds * 100.0 / (SELECT SUM(seconds) FROM songs), 1) AS share FROM songs ORDER BY id;
