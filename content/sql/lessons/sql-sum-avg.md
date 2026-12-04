---
title: Totals and Averages
kind: theory_practice
---
=== theory
Two more aggregates do the maths for you:

- `SUM(column)` adds up all the values.
- `AVG(column)` gives the average (the sum divided by how many values there are).

Both skip `NULL` values. `AVG` always returns a decimal number, even for whole numbers, so it's common to wrap it in `ROUND`:

```sql
SELECT SUM(steps) AS total_steps,
       ROUND(AVG(steps), 1) AS daily_average
FROM walks;
```

```
total_steps | daily_average
------------+--------------
24600       | 8200.0
(1 row)
```

You can also aggregate a calculation, like `SUM(price * quantity)`: SQL works out the value for each row first, then adds the results.
=== task
The `playlist` table holds the songs for a road trip, with each song's length in seconds. Return one row with three columns, in this order:

1. the number of songs, named `songs`
2. the total length in seconds, named `total_seconds`
3. the average length in seconds, rounded to 1 decimal place, named `avg_seconds`
=== hint
`COUNT(*)`, `SUM(seconds)` and `ROUND(AVG(seconds), 1)`, each with an `AS` name.
=== starter
-- Summarise the playlist
SELECT title, seconds
FROM playlist;
=== solution
SELECT COUNT(*) AS songs,
       SUM(seconds) AS total_seconds,
       ROUND(AVG(seconds), 1) AS avg_seconds
FROM playlist;
=== setup
CREATE TABLE playlist (id INTEGER PRIMARY KEY, title TEXT, artist TEXT, seconds INTEGER);
INSERT INTO playlist (title, artist, seconds) VALUES
  ('Highway Sunrise', 'The Lanterns', 214),
  ('Neon Raccoon', 'Synth Alley', 187),
  ('Gas Station Tacos', 'Big Hat Trio', 241),
  ('Windows Down', 'Lola Vey', 198),
  ('Mile Marker 9', 'The Lanterns', 263),
  ('Almost There', 'Synth Alley', 176);
=== tests
code | Uses SUM | /\bsum\s*\(/i
code | Uses AVG | /\bavg\s*\(/i
result | Returns 6 songs, 1279 seconds, 213.2 average | SELECT COUNT(*), SUM(seconds), ROUND(AVG(seconds), 1) FROM playlist;
columns | Names the columns songs, total_seconds, avg_seconds | songs, total_seconds, avg_seconds
