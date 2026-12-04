---
title: Ranges with BETWEEN
kind: theory_practice
---
=== theory
Looking for values inside a range? You could write two comparisons:

```sql
WHERE price_cents >= 200 AND price_cents <= 350
```

**`BETWEEN`** says the same thing in a shorter, friendlier way:

```sql
SELECT pastry, price_cents
FROM bakery
WHERE price_cents BETWEEN 200 AND 350;
```

Two things to remember:
- `BETWEEN` is **inclusive**: both ends count, so a pastry costing exactly `200` or `350` is kept.
- Write the **smaller** value first. `BETWEEN 350 AND 200` finds nothing.

You can flip it with `NOT BETWEEN` to find everything outside the range.

This lesson's table is `bakery`.
=== task
From `bakery`, show `pastry` and `calories` (in that order) for every pastry with between `250` and `400` calories, including both ends.
=== hint
`WHERE calories BETWEEN 250 AND 400`
=== starter
-- Pastries from 250 to 400 calories
SELECT pastry, calories FROM bakery;
=== solution
SELECT pastry, calories
FROM bakery
WHERE calories BETWEEN 250 AND 400;
=== setup
CREATE TABLE bakery (id INTEGER PRIMARY KEY, pastry TEXT, price_cents INTEGER, calories INTEGER);
INSERT INTO bakery (pastry, price_cents, calories) VALUES
  ('Cinnamon Swirl', 325, 420),
  ('Lemon Tart', 290, 250),
  ('Almond Croissant', 375, 400),
  ('Mini Muffin', 150, 180),
  ('Pain au Chocolat', 310, 330),
  ('Fruit Scone', 240, 249),
  ('Eclair', 350, 262);
=== tests
code | Uses BETWEEN | /\bbetween\b/i
result | Keeps 250 to 400 calories, both ends included | SELECT pastry, calories FROM bakery WHERE calories BETWEEN 250 AND 400;
columns | Columns are pastry and calories | pastry, calories
