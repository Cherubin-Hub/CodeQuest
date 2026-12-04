---
title: Making Choices with CASE
kind: theory_practice
---
=== theory
`CASE` lets a query make decisions, like an *if / else* for each row:

```sql
SELECT player,
       CASE
         WHEN score >= 9000 THEN 'Gold'
         WHEN score >= 5000 THEN 'Silver'
         ELSE 'Bronze'
       END AS medal
FROM arcade_scores;
```

How it works:

- SQL checks each `WHEN` from top to bottom and uses the `THEN` value of the **first** one that's true.
- If none match, it uses the `ELSE` value. Without an `ELSE`, you'd get `NULL`.
- `END` closes the whole thing, and `AS` names the new column.

Order matters! A score of 9500 is also `>= 5000`, but because the Gold line comes first, it wins Gold.

```
player | medal
-------+-------
Kit    | Gold
Rory   | Bronze
(2 rows)
```
=== task
The `snacks` table lists a café's treats. Show `name`, `calories` and a third column named `label`:

- `Light` when calories are under 200,
- `Medium` when calories are under 400,
- `Hearty` for everything else.

Keep the table's original row order.
=== hint
`CASE WHEN calories < 200 THEN 'Light' WHEN calories < 400 THEN 'Medium' ELSE 'Hearty' END AS label`
=== starter
-- Label every snack
SELECT name, calories
FROM snacks;
=== solution
SELECT name,
       calories,
       CASE
         WHEN calories < 200 THEN 'Light'
         WHEN calories < 400 THEN 'Medium'
         ELSE 'Hearty'
       END AS label
FROM snacks;
=== setup
CREATE TABLE snacks (id INTEGER PRIMARY KEY, name TEXT, calories INTEGER, price REAL);
INSERT INTO snacks (name, calories, price) VALUES
  ('Fruit cup', 120, 3.5),
  ('Cinnamon roll', 420, 4.25),
  ('Granola bar', 200, 2.75),
  ('Cheese toastie', 390, 5.5),
  ('Mini muffin', 150, 1.95),
  ('Brownie', 465, 3.75);
=== tests
code | Uses CASE ... END | /\bcase\b[\s\S]*\bend\b/i
result | Labels every snack correctly | SELECT name, calories, CASE WHEN calories < 200 THEN 'Light' WHEN calories < 400 THEN 'Medium' ELSE 'Hearty' END FROM snacks;
columns | Names the columns name, calories, label | name, calories, label
