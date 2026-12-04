---
title: Smallest and Biggest
kind: theory_practice
---
=== theory
`MIN(column)` finds the smallest value and `MAX(column)` the largest. Like the other aggregates, they ignore `NULL`s.

They work on text too: for text, "smallest" means first in alphabetical order.

```sql
SELECT MIN(price) AS cheapest,
       MAX(price) AS priciest,
       MAX(price) - MIN(price) AS price_range
FROM cupcakes;
```

```
cheapest | priciest | price_range
---------+----------+------------
2        | 6        | 4
(1 row)
```

Notice the last column: you can do arithmetic with aggregate results, just like with normal columns.

One thing to watch out for: `SELECT name, MAX(price)` looks like it would give you the name of the priciest cupcake, but mixing plain columns with aggregates like this isn't reliable. To find *which* row has the top value, use `ORDER BY price DESC LIMIT 1` instead.
=== task
The `sunflowers` table records the height in centimetres of each sunflower in a growing contest. Only look at the flowers in the `Junior` category. Return one row with three columns, in this order:

1. the shortest height, named `shortest`
2. the tallest height, named `tallest`
3. the difference between them, named `spread`
=== hint
`MIN(height_cm)`, `MAX(height_cm)` and `MAX(height_cm) - MIN(height_cm)`, plus `WHERE category = 'Junior'`.
=== starter
-- Find the shortest and tallest Junior sunflowers
SELECT grower, height_cm
FROM sunflowers;
=== solution
SELECT MIN(height_cm) AS shortest,
       MAX(height_cm) AS tallest,
       MAX(height_cm) - MIN(height_cm) AS spread
FROM sunflowers
WHERE category = 'Junior';
=== setup
CREATE TABLE sunflowers (id INTEGER PRIMARY KEY, grower TEXT, category TEXT, height_cm INTEGER);
INSERT INTO sunflowers (grower, category, height_cm) VALUES
  ('Ivy', 'Junior', 142),
  ('Marco', 'Open', 305),
  ('Bea', 'Junior', 188),
  ('Otis', 'Junior', 97),
  ('Priya', 'Open', 262),
  ('Finn', 'Junior', 171),
  ('Hana', 'Open', 340);
=== tests
code | Uses MIN | /\bmin\s*\(/i
code | Uses MAX | /\bmax\s*\(/i
result | Returns 97, 188 and 91 | SELECT MIN(height_cm), MAX(height_cm), MAX(height_cm) - MIN(height_cm) FROM sunflowers WHERE category = 'Junior';
columns | Names the columns shortest, tallest, spread | shortest, tallest, spread
