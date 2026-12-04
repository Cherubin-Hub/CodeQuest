---
title: Recap: Subqueries
kind: mastery
---
=== theory
A **subquery** is a query in parentheses inside another query. SQL runs it first and uses its answer:

- One value in `WHERE`: `price > (SELECT AVG(price) FROM sneakers)`
- A list of values with `IN`: `brand_id IN (SELECT id FROM brands WHERE ...)`
- One value in the `SELECT` list, shown on every row and usable in math.

You can mix all three in a single query.
=== task
Find the sneakers made by brands whose `country` is `'Japan'` (see the `brands` table) **and** that cost more than the average price of all sneakers. Show three columns in this order: `model`, `price`, and how far the price is above that average, rounded to 2 decimal places, named `above_avg`. Sort by `price` (highest first).
=== hint
Filter with `brand_id IN (SELECT id FROM brands WHERE country = 'Japan')` and `price > (SELECT AVG(price) FROM sneakers)`. For the third column: `ROUND(price - (SELECT AVG(price) FROM sneakers), 2) AS above_avg`.
=== starter
-- model | price | above_avg
=== solution
SELECT model, price,
       ROUND(price - (SELECT AVG(price) FROM sneakers), 2) AS above_avg
FROM sneakers
WHERE brand_id IN (SELECT id FROM brands WHERE country = 'Japan')
  AND price > (SELECT AVG(price) FROM sneakers)
ORDER BY price DESC;
=== setup
CREATE TABLE brands (id INTEGER PRIMARY KEY, name TEXT, country TEXT);
INSERT INTO brands (id, name, country) VALUES
  (1, 'Kumo', 'Japan'),
  (2, 'Veloce', 'Italy'),
  (3, 'Stride Co', 'USA'),
  (4, 'Hikari', 'Japan');
CREATE TABLE sneakers (id INTEGER PRIMARY KEY, model TEXT, brand_id INTEGER, price INTEGER);
INSERT INTO sneakers (id, model, brand_id, price) VALUES
  (1, 'Cloud Hopper', 1, 135),
  (2, 'Strada Lux', 2, 180),
  (3, 'Street Dash', 3, 90),
  (4, 'Neon Drift', 4, 150),
  (5, 'Pebble Run', 1, 75),
  (6, 'Corsa Prima', 2, 140),
  (7, 'Night Owl', 4, 110),
  (8, 'Court King', 3, 130);
=== tests
code | Uses IN with a subquery | /\bin\s*\(\s*select\b/i
code | Compares with an AVG subquery | /\(\s*select\s+avg\s*\(/i
columns | Columns are model, price, above_avg | model, price, above_avg
result | Pricey Japanese sneakers, highest first | SELECT model, price, ROUND(price - (SELECT AVG(price) FROM sneakers), 2) AS above_avg FROM sneakers WHERE brand_id IN (SELECT id FROM brands WHERE country = 'Japan') AND price > (SELECT AVG(price) FROM sneakers) ORDER BY price DESC;
