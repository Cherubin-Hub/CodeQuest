---
title: Rounding and Distances
kind: theory_practice
---
=== theory
Numbers have helpers too:

- `ROUND(x, digits)` rounds to that many decimal places: `ROUND(3.14159, 2)` gives `3.14`. With no digits, it rounds to a whole number (shown as `3.0`).
- `ABS(x)` gives the **absolute value**, the distance from zero with the minus sign dropped: `ABS(-7)` gives `7`.

They combine nicely with arithmetic. `ABS(a - b)` tells you how far apart two numbers are, no matter which one is bigger.

Remember integer division: `450 / 1000` is `0`, because both numbers are whole. Divide by `1000.0` to keep the decimals:

```sql
SELECT ROUND(450 / 1000.0, 1) AS litres,
       ABS(18 - 22) AS gap;
```

```
litres | gap
-------+----
0.5    | 4
(1 row)
```
=== task
The `greenhouse` table tracks each plant's ideal and current temperature, plus its daily water in millilitres. Show three columns, in this order:

1. `plant`
2. how many degrees the current temperature is away from the target, always positive, named `temp_gap`
3. the daily water in litres, rounded to 1 decimal place, named `litres`
=== hint
`ABS(current_temp - target_temp)` and `ROUND(water_ml / 1000.0, 1)`. Don't forget the `.0`!
=== starter
-- How far off is each plant, and how much water does it get?
SELECT plant
FROM greenhouse;
=== solution
SELECT plant,
       ABS(current_temp - target_temp) AS temp_gap,
       ROUND(water_ml / 1000.0, 1) AS litres
FROM greenhouse;
=== setup
CREATE TABLE greenhouse (id INTEGER PRIMARY KEY, plant TEXT, target_temp INTEGER, current_temp INTEGER, water_ml INTEGER);
INSERT INTO greenhouse (plant, target_temp, current_temp, water_ml) VALUES
  ('Basil', 24, 21, 350),
  ('Cactus', 28, 31, 40),
  ('Fern', 19, 19, 820),
  ('Tomato', 23, 17, 1460),
  ('Orchid', 22, 25, 260);
=== tests
code | Uses ABS | /\babs\s*\(/i
code | Uses ROUND | /\bround\s*\(/i
result | Shows the temperature gap and litres | SELECT plant, ABS(current_temp - target_temp), ROUND(water_ml / 1000.0, 1) FROM greenhouse;
columns | Names the columns plant, temp_gap, litres | plant, temp_gap, litres
