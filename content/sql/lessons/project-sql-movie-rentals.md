---
title: Final Project: Movie Rental Reports
kind: project
xp: 100
gems: 25
---
=== theory
This is the **final project of the Beginner level**. Pass it and the level is complete!

You've been hired to look after the database of **Reel Corner**, a small neighborhood movie rental shop. It has three tables:

- `movies`: every movie on the shelf, with its `genre` and `daily_rate` (the price per day)
- `customers`: the people who rent from the shop
- `rentals`: one row per rental, with the `movie_id`, the `customer_id`, the day it was `rented_on`, how many `days` it was rented for, and `returned_on` (which is `NULL` while the movie is still out)

Today you'll bring the database up to date with a few changes, then write the report the owner reads every week: how much each customer has spent and how many movies they still have at home.

This one project pulls together almost everything from the Beginner level:

- `INSERT`, `UPDATE` and `DELETE` to change the data
- `WHERE`, `NULL` checks and `CASE` to pick the right rows
- a subquery to find movies nobody has rented
- `JOIN`s across three tables, `GROUP BY` with `COUNT` and `SUM`, `ROUND` and `ORDER BY` for the report

A few tips:

- **Order matters.** Your statements run from top to bottom. Think about what each one does to the next, for example whether a brand-new movie has been rented yet when you clean up the catalog.
- **Look before you change.** Open the tables panel or run a quick `SELECT * FROM rentals;` to see the data. Only the **last** query's result is checked as your report, so finish with it.
- **Build the report in small steps.** Start with the joins, then add `GROUP BY`, then one column at a time.
=== task
Write one script that does all of this, in this order:

1. Add a new customer with `id` 6, `name` `'Farah Khan'` and `city` `'Riverton'`.
2. Add a new movie with `id` 9, `title` `'Moon Garden'`, `genre` `'Family'` and `daily_rate` 2.49.
3. Record a rental: Farah Khan rents Moon Garden on `'2026-11-28'` for 3 `days`. She hasn't returned it yet, so `returned_on` stays `NULL`.
4. The rental with `id` 5 just came back: set its `returned_on` to `'2026-11-21'`.
5. Horror movies get a holiday price bump: raise the `daily_rate` of every `'Horror'` movie by 0.50.
6. Delete every movie that has **never been rented** (its `id` doesn't appear in `rentals`). Use a subquery so it keeps working when the data changes.
7. Finish with the weekly report, showing one row per customer who has rented at least one movie, with these columns:
   - `name`
   - `rentals`: how many rentals they have
   - `still_out`: how many of those rentals have no `returned_on` yet
   - `total_spent`: the sum of `days * daily_rate` for their rentals, rounded to 2 decimals
8. Sort the report by `total_spent` from highest to lowest, and by `name` (A to Z) when two totals are equal.
=== hint
- Steps 1 to 3 are `INSERT INTO ... VALUES ...;` statements. List the columns so you can leave `returned_on` out (or write `NULL`).
- Steps 4 and 5 are `UPDATE ... SET ... WHERE ...;`. To raise a price, use the column itself: `SET daily_rate = daily_rate + 0.5`.
- Step 6: `DELETE FROM movies WHERE id NOT IN (SELECT ... FROM rentals);`
- For the report, join `rentals` to `customers` and to `movies`, then `GROUP BY` the customer. `still_out` can add up a `CASE` that gives 1 when `returned_on IS NULL` and 0 otherwise.
=== setup
CREATE TABLE movies (id INTEGER PRIMARY KEY, title TEXT NOT NULL, genre TEXT, daily_rate REAL);
INSERT INTO movies (id, title, genre, daily_rate) VALUES
  (1, 'The Last Lighthouse', 'Drama', 2.99),
  (2, 'Night of the Crows', 'Horror', 3.49),
  (3, 'Laser Llamas', 'Comedy', 1.99),
  (4, 'Deep Signal', 'Sci-Fi', 3.99),
  (5, 'The Quiet Field', 'Drama', 2.49),
  (6, 'Basement Tapes', 'Horror', 2.99),
  (7, 'Robot Prom', 'Comedy', 1.49),
  (8, 'Frozen Orbit', 'Sci-Fi', 3.49);
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL, city TEXT);
INSERT INTO customers (id, name, city) VALUES
  (1, 'Maya Chen', 'Riverton'),
  (2, 'Omar Haddad', 'Lakeside'),
  (3, 'Lucia Romero', 'Riverton'),
  (4, 'Tom Becker', 'Hillcrest'),
  (5, 'Priya Nair', 'Lakeside');
CREATE TABLE rentals (id INTEGER PRIMARY KEY, movie_id INTEGER, customer_id INTEGER, rented_on TEXT, days INTEGER, returned_on TEXT);
INSERT INTO rentals (id, movie_id, customer_id, rented_on, days, returned_on) VALUES
  (1, 1, 1, '2026-11-02', 3, '2026-11-05'),
  (2, 2, 1, '2026-11-09', 2, '2026-11-11'),
  (3, 4, 2, '2026-11-10', 4, '2026-11-14'),
  (4, 3, 3, '2026-11-12', 1, '2026-11-13'),
  (5, 6, 2, '2026-11-18', 2, NULL),
  (6, 5, 4, '2026-11-20', 5, '2026-11-25'),
  (7, 2, 3, '2026-11-24', 3, NULL),
  (8, 4, 1, '2026-11-26', 2, NULL);
=== starter
-- 1. Add the new customer

-- 2. Add the new movie

-- 3. Record Farah's rental

-- 4. Mark rental 5 as returned

-- 5. Raise the Horror prices

-- 6. Delete movies that were never rented

-- 7 and 8. The weekly report (keep it as the last query)
=== solution
-- 1. Add the new customer
INSERT INTO customers (id, name, city)
VALUES (6, 'Farah Khan', 'Riverton');

-- 2. Add the new movie
INSERT INTO movies (id, title, genre, daily_rate)
VALUES (9, 'Moon Garden', 'Family', 2.49);

-- 3. Record Farah's rental
INSERT INTO rentals (movie_id, customer_id, rented_on, days)
VALUES (9, 6, '2026-11-28', 3);

-- 4. Mark rental 5 as returned
UPDATE rentals
SET returned_on = '2026-11-21'
WHERE id = 5;

-- 5. Raise the Horror prices
UPDATE movies
SET daily_rate = daily_rate + 0.5
WHERE genre = 'Horror';

-- 6. Delete movies that were never rented
DELETE FROM movies
WHERE id NOT IN (SELECT movie_id FROM rentals);

-- 7 and 8. The weekly report
SELECT c.name,
       COUNT(*) AS rentals,
       SUM(CASE WHEN r.returned_on IS NULL THEN 1 ELSE 0 END) AS still_out,
       ROUND(SUM(r.days * m.daily_rate), 2) AS total_spent
FROM rentals AS r
JOIN customers AS c ON r.customer_id = c.id
JOIN movies AS m ON r.movie_id = m.id
GROUP BY c.id
ORDER BY total_spent DESC, c.name;
=== tests
expr | Farah Khan is added as customer 6 | SELECT COUNT(*) = 1 FROM customers WHERE id = 6 AND name = 'Farah Khan' AND city = 'Riverton'
expr | Moon Garden is added as movie 9 | SELECT COUNT(*) = 1 FROM movies WHERE id = 9 AND title = 'Moon Garden' AND genre = 'Family' AND ROUND(daily_rate, 2) = 2.49
expr | Farah's 3-day Moon Garden rental is recorded and still out | SELECT COUNT(*) = 1 FROM rentals WHERE customer_id = 6 AND movie_id = 9 AND rented_on = '2026-11-28' AND days = 3 AND returned_on IS NULL
expr | Rental 5 is returned on 2026-11-21 | SELECT COUNT(*) = 1 FROM rentals WHERE id = 5 AND returned_on = '2026-11-21'
expr | Horror movies cost 0.50 more per day | SELECT SUM(id = 2 AND ROUND(daily_rate, 2) = 3.99) + SUM(id = 6 AND ROUND(daily_rate, 2) = 3.49) + SUM(id = 1 AND ROUND(daily_rate, 2) = 2.99) + SUM(id = 4 AND ROUND(daily_rate, 2) = 3.99) = 4 FROM movies
expr | Movies that were never rented are deleted | SELECT COUNT(*) = 7 AND SUM(title IN ('Robot Prom', 'Frozen Orbit')) = 0 AND SUM(title = 'Moon Garden') = 1 FROM movies
code | Finds unrented movies with a subquery | /not\s+in\s*\(\s*select\b/i
code | Joins rentals, customers and movies | /join[\s\S]*join/i
code | Groups the report by customer | /group\s+by\s+(c\.id|c\.name|customers\.id|customers\.name|r\.customer_id|rentals\.customer_id|customer_id|name|id)\b/i
code | Counts still-out rentals with IS NULL | /is\s+null/i
columns | Report columns are name, rentals, still_out, total_spent | name, rentals, still_out, total_spent
code | Sorts by total_spent, highest first, then by name | /order\s+by\s+total_spent\s+desc\s*,\s*(c\.|customers\.)?name\b/i
result | Shows the right weekly report | INSERT INTO customers (id, name, city) VALUES (6, 'Farah Khan', 'Riverton'); INSERT INTO movies (id, title, genre, daily_rate) VALUES (9, 'Moon Garden', 'Family', 2.49); INSERT INTO rentals (movie_id, customer_id, rented_on, days) VALUES (9, 6, '2026-11-28', 3); UPDATE rentals SET returned_on = '2026-11-21' WHERE id = 5; UPDATE movies SET daily_rate = daily_rate + 0.5 WHERE genre = 'Horror'; DELETE FROM movies WHERE id NOT IN (SELECT movie_id FROM rentals); SELECT c.name, COUNT(*), SUM(CASE WHEN r.returned_on IS NULL THEN 1 ELSE 0 END), ROUND(SUM(r.days * m.daily_rate), 2) AS total_spent FROM rentals AS r JOIN customers AS c ON r.customer_id = c.id JOIN movies AS m ON r.movie_id = m.id GROUP BY c.id ORDER BY total_spent DESC, c.name;
