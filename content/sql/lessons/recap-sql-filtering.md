---
title: Recap: Bike Share
kind: mastery
---
=== theory
You've built a full filtering toolkit: `WHERE` with `=`, comparisons like `<>` and `>=`, `AND` / `OR` / `NOT` with parentheses, ranges with `BETWEEN` and lists with `IN`. The trick is combining them. Read each requirement, turn it into a condition, then join the conditions with `AND`. The city bike share needs your help picking rides from the `bikes` table.
=== task
From `bikes`, show `bike` and `hourly_rate` (in that order) for every vehicle that matches **all** of these:
- its `type` is `e-bike` or `scooter` (use `IN`)
- its `battery` is between `40` and `90`, inclusive
- its `station` is **not** `Harbor`
=== hint
Three conditions joined with `AND`: one `IN (...)`, one `BETWEEN ... AND ...`, one `<>`.
=== starter
-- Find the rideable vehicles
SELECT bike, hourly_rate FROM bikes;
=== solution
SELECT bike, hourly_rate
FROM bikes
WHERE type IN ('e-bike', 'scooter')
  AND battery BETWEEN 40 AND 90
  AND station <> 'Harbor';
=== setup
CREATE TABLE bikes (id INTEGER PRIMARY KEY, bike TEXT, type TEXT, hourly_rate INTEGER, battery INTEGER, station TEXT);
INSERT INTO bikes (bike, type, hourly_rate, battery, station) VALUES
  ('Zippy', 'e-bike', 6, 85, 'Park'),
  ('Old Faithful', 'classic', 3, 0, 'Park'),
  ('Volt', 'scooter', 5, 40, 'Market'),
  ('Breeze', 'e-bike', 6, 95, 'Market'),
  ('Sparky', 'scooter', 5, 62, 'Harbor'),
  ('Comet', 'e-bike', 7, 90, 'Station'),
  ('Pebble', 'scooter', 4, 25, 'Park'),
  ('Rover', 'cargo', 8, 70, 'Market');
=== tests
code | Uses IN | /\bin\s*\(/i
code | Uses BETWEEN | /\bbetween\b/i
result | Shows the matching vehicles | SELECT bike, hourly_rate FROM bikes WHERE type IN ('e-bike', 'scooter') AND battery BETWEEN 40 AND 90 AND station <> 'Harbor';
