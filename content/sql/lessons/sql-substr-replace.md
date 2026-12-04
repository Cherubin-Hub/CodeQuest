---
title: Trimming, Slicing and Swapping
kind: theory_practice
---
=== theory
Real data is often a bit messy. These three functions help tidy it up:

- `TRIM(x)` removes spaces from the start and end: `TRIM('  Cloud  ')` gives `Cloud`.
- `SUBSTR(x, start, count)` cuts out part of the text. Positions start at **1**: `SUBSTR('NK-2024', 1, 2)` gives `NK`. Leave out `count` to keep everything to the end: `SUBSTR('NK-2024', 4)` gives `2024`.
- `REPLACE(x, find, swap)` swaps every match: `REPLACE('red_and_white', '_', ' ')` gives `red and white`.

```sql
SELECT SUBSTR(code, 4) AS number,
       REPLACE(code, '-', '/') AS slashed
FROM tickets;
```

```
number | slashed
-------+--------
2024   | NK/2024
(1 row)
```

Functions can also be **nested**, one inside another, like `UPPER(TRIM(name))`. The innermost one runs first.
=== task
The `sneakers` table came from a sloppy spreadsheet. Show three tidy columns, in this order:

1. `model` with the extra spaces removed, named `model`
2. the first 3 characters of `sku` (the brand code), named `brand`
3. `colorway` with every underscore `_` replaced by a space, named `colorway`
=== hint
`TRIM(model)`, `SUBSTR(sku, 1, 3)` and `REPLACE(colorway, '_', ' ')`, each with an `AS` name.
=== starter
-- Tidy up the sneakers
SELECT model, sku, colorway
FROM sneakers;
=== solution
SELECT TRIM(model) AS model,
       SUBSTR(sku, 1, 3) AS brand,
       REPLACE(colorway, '_', ' ') AS colorway
FROM sneakers;
=== setup
CREATE TABLE sneakers (id INTEGER PRIMARY KEY, model TEXT, sku TEXT, colorway TEXT, size REAL);
INSERT INTO sneakers (model, sku, colorway, size) VALUES
  ('  Cloud Hopper', 'ZPH-1001', 'sky_blue', 9.5),
  ('Street Comet  ', 'VLT-2040', 'black_and_gold', 10),
  (' Trail Fox ', 'ZPH-1187', 'forest_green', 8),
  ('Neon Dash', 'KRA-0303', 'hot_pink_glow', 11);
=== tests
code | Uses TRIM | /\btrim\s*\(/i
code | Uses SUBSTR | /\bsubstr\s*\(/i
code | Uses REPLACE | /\breplace\s*\(/i
result | Shows tidy model, brand and colorway | SELECT TRIM(model), SUBSTR(sku, 1, 3), REPLACE(colorway, '_', ' ') FROM sneakers;
columns | Names the columns model, brand, colorway | model, brand, colorway
