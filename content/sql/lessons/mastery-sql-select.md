---
title: Mastery Challenge
kind: mastery
---
=== theory
Time to put your selecting skills together! You know how to pick columns, rename them, calculate new ones and trim the result with `LIMIT`. The greenhouse keeper needs a quick watering report from the `plants` table, and you're the one to write it.
=== task
From the `plants` table, show the **first 4 rows** with three columns, in this order:
1. `name`, renamed to `plant`
2. `room`
3. how many millilitres of water the plant needs per week (`water_ml` times `waterings_per_week`), named `weekly_ml`
=== hint
Alias the first column and the calculation with `AS`, and finish with `LIMIT 4`.
=== starter
-- Weekly watering report
SELECT * FROM plants;
=== solution
SELECT name AS plant, room, water_ml * waterings_per_week AS weekly_ml
FROM plants
LIMIT 4;
=== setup
CREATE TABLE plants (id INTEGER PRIMARY KEY, name TEXT, room TEXT, water_ml INTEGER, waterings_per_week INTEGER, price REAL);
INSERT INTO plants (name, room, water_ml, waterings_per_week, price) VALUES
  ('Fern', 'Bathroom', 200, 3, 14.5),
  ('Cactus', 'Office', 50, 1, 9.0),
  ('Monstera', 'Living room', 400, 2, 32.0),
  ('Basil', 'Kitchen', 150, 4, 4.5),
  ('Snake Plant', 'Bedroom', 100, 1, 21.0),
  ('Orchid', 'Office', 80, 2, 27.5);
=== tests
code | Uses LIMIT | /\blimit\b/i
result | Report is correct | SELECT name, room, water_ml * waterings_per_week FROM plants LIMIT 4;
columns | Columns are plant, room, weekly_ml | plant, room, weekly_ml
