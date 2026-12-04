---
title: Subqueries in WHERE
kind: theory_practice
---
=== theory
Which runners finished faster than average? You *could* run two queries: first find the average, then copy that number into a second query. But if the data changes, your copied number goes stale.

A **subquery** is a query tucked inside another query, wrapped in parentheses. SQL runs the inner one first and drops its answer right into place:

```sql
SELECT name, minutes
FROM runners
WHERE minutes < (SELECT AVG(minutes) FROM runners);
```

Here `(SELECT AVG(minutes) FROM runners)` returns a single value, say `31.5`, so the outer query becomes `WHERE minutes < 31.5`. Because it produces one value, it's called a **single-value** (or scalar) subquery, and you can use it anywhere a number would fit: with `=`, `<`, `>`, `<>` and friends.

The inner query can even use a different table or its own `WHERE`.
=== task
The `scores` table holds arcade results. Show the `player` and `points` of every score that is **higher than the average** `points`, sorted by `points` (highest first). Let a subquery work out the average.
=== hint
`WHERE points > (SELECT AVG(points) FROM scores)`, then `ORDER BY points DESC`.
=== starter
-- Who beat the average score?
=== solution
SELECT player, points
FROM scores
WHERE points > (SELECT AVG(points) FROM scores)
ORDER BY points DESC;
=== setup
CREATE TABLE scores (id INTEGER PRIMARY KEY, player TEXT, game TEXT, points INTEGER);
INSERT INTO scores (id, player, game, points) VALUES
  (1, 'NovaKid', 'Meteor Mash', 1800),
  (2, 'PixelPam', 'Meteor Mash', 3400),
  (3, 'Glitch', 'Turbo Kart', 2500),
  (4, 'Ranger7', 'Turbo Kart', 900),
  (5, 'Sprocket', 'Meteor Mash', 2950),
  (6, 'Yuki', 'Turbo Kart', 2200),
  (7, 'Bolt', 'Meteor Mash', 1450);
=== tests
code | Uses a subquery with AVG | /\(\s*select\s+avg\s*\(/i
nocode | Doesn't hard-code the average | /\d{3,}/
result | Scores above average, highest first | SELECT player, points FROM scores WHERE points > (SELECT AVG(points) FROM scores) ORDER BY points DESC;
