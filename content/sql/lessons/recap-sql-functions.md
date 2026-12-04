---
title: Recap: Quest Board
kind: mastery
---
=== theory
This chapter gave you a toolbox for reshaping values in a query:

- `UPPER`, `LOWER` and `LENGTH` for text,
- `||` to glue pieces together,
- `TRIM`, `SUBSTR` and `REPLACE` to clean and slice,
- `ROUND` and `ABS` for numbers,
- `CASE WHEN ... THEN ... ELSE ... END` for decisions.

Functions can be nested, and the innermost one runs first. Time to use them together!
=== task
The tavern's `quests` table is a mess of stray spaces and odd capitals. Build a tidy quest board with three columns, in this order:

1. `title` with extra spaces removed and written in capitals, named `quest`
2. the reward in the format `<reward_gold> gold`, for example `120 gold`, named `reward`
3. a column named `rank`: `S` when `danger` is 8 or more, `A` when it's 5 or more, otherwise `B`

Sort the board by `danger` from highest to lowest.
=== hint
`UPPER(TRIM(title))`, `reward_gold || ' gold'`, then a `CASE` with two `WHEN`s. Finish with `ORDER BY danger DESC`.
=== starter
-- Build the tidy quest board
SELECT title, reward_gold, danger
FROM quests;
=== solution
SELECT UPPER(TRIM(title)) AS quest,
       reward_gold || ' gold' AS reward,
       CASE
         WHEN danger >= 8 THEN 'S'
         WHEN danger >= 5 THEN 'A'
         ELSE 'B'
       END AS rank
FROM quests
ORDER BY danger DESC;
=== setup
CREATE TABLE quests (id INTEGER PRIMARY KEY, title TEXT, reward_gold INTEGER, danger INTEGER);
INSERT INTO quests (title, reward_gold, danger) VALUES
  ('  rescue the baker''s cat', 40, 2),
  ('Slay the Marsh Wyrm  ', 900, 9),
  (' escort a Merchant ', 150, 5),
  ('find the lost Lantern', 75, 3),
  ('  Guard the North Gate', 220, 6);
=== tests
code | Uses CASE | /\bcase\b/i
code | Uses TRIM | /\btrim\s*\(/i
result | Builds the sorted quest board | SELECT UPPER(TRIM(title)), reward_gold || ' gold', CASE WHEN danger >= 8 THEN 'S' WHEN danger >= 5 THEN 'A' ELSE 'B' END FROM quests ORDER BY danger DESC;
columns | Names the columns quest, reward, rank | quest, reward, rank
