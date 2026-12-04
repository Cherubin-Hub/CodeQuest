---
title: Final: Data Cleanup
kind: mastery
xp: 40
gems: 10
---
=== theory
The Guild of Wanderers imported its member list from three old spreadsheets, and the `members` table is a mess: stray spaces, shouting email addresses, missing levels, members with no email at all, and the same person signed up twice.

This time you're not just reading data, you're **fixing** it with `UPDATE` and `DELETE`. Plan your steps carefully: the order can matter. For example, two emails that look different now might turn out to be the same once they're cleaned up.

A subquery can help with duplicates. This query lists the lowest `id` for each email:

```sql
SELECT MIN(id) FROM members GROUP BY email;
```

Any row whose `id` is not in that list is a duplicate.
=== task
Clean up the `members` table so that:

1. every `name` has no spaces at the start or end,
2. every `email` has no spaces at the start or end and is all lowercase,
3. every missing (`NULL`) `level` becomes `1`,
4. members with no email (`NULL`) are deleted,
5. when two members share the same (cleaned) email, only the one with the **lowest** `id` is kept.

Finish by showing the whole table with `SELECT * FROM members ORDER BY id;`.
=== hint
Two `UPDATE`s (use `TRIM` and `LOWER`), one `UPDATE ... WHERE level IS NULL`, `DELETE ... WHERE email IS NULL`, then `DELETE FROM members WHERE id NOT IN (SELECT MIN(id) FROM members GROUP BY email);`
=== starter
-- Clean up the guild's member list
=== solution
UPDATE members
SET name = TRIM(name),
    email = LOWER(TRIM(email));

UPDATE members
SET level = 1
WHERE level IS NULL;

DELETE FROM members
WHERE email IS NULL;

DELETE FROM members
WHERE id NOT IN (SELECT MIN(id) FROM members GROUP BY email);

SELECT * FROM members ORDER BY id;
=== setup
CREATE TABLE members (id INTEGER PRIMARY KEY, name TEXT, email TEXT, level INTEGER);
INSERT INTO members (id, name, email, level) VALUES
  (1, '  Rowan ', 'Rowan@Guild.io', 5),
  (2, 'Saffi', 'saffi@guild.io ', NULL),
  (3, 'Tobin  ', NULL, 3),
  (4, 'Rowan', 'rowan@guild.io', 5),
  (5, ' Uma', 'UMA@guild.io', 8),
  (6, 'Wren', 'wren@guild.io', NULL),
  (7, 'Saffi', ' SAFFI@GUILD.IO', 2),
  (8, 'Xavi', NULL, 1);
=== tests
expr | Names and emails are tidy | SELECT COUNT(*) > 0 AND SUM(name <> TRIM(name) OR email <> LOWER(TRIM(email))) = 0 FROM members
expr | Missing levels became 1 | SELECT (SELECT COUNT(*) FROM members WHERE level IS NULL) = 0 AND (SELECT level FROM members WHERE id = 6) = 1
expr | Members without email are gone | SELECT (SELECT COUNT(*) FROM members WHERE email IS NULL) = 0 AND (SELECT COUNT(*) FROM members WHERE id IN (3, 8)) = 0
expr | Duplicates removed, lowest ids kept | SELECT COUNT(*) = 4 AND SUM(id) = 14 FROM members
result | Shows the clean table | UPDATE members SET name = TRIM(name), email = LOWER(TRIM(email)); UPDATE members SET level = 1 WHERE level IS NULL; DELETE FROM members WHERE email IS NULL; DELETE FROM members WHERE id NOT IN (SELECT MIN(id) FROM members GROUP BY email); SELECT * FROM members ORDER BY id;
