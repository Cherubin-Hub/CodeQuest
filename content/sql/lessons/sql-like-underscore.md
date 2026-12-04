---
title: One Character with _
kind: theory_practice
---
=== theory
`%` matches any number of characters, but sometimes you need to be more exact. The underscore `_` matches **exactly one** character, no more and no less.

Our arcade labels its machines with codes like `A1`, `A12` or `B203`. To find codes that are the letter `B` followed by exactly two characters:

```sql
SELECT code, game
FROM arcade_machines
WHERE code LIKE 'B__';
```

That pattern matches `B12` but not `B4` (too short) or `B203` (too long).

You can mix both wildcards: `'_1%'` means "any first character, then a 1, then anything". It would match `A12`, `C1` and `B15`.

As before, `LIKE` in SQLite doesn't care about upper or lower case for plain letters.
=== task
Using the `arcade_machines` table, show the `code` and `game` of every machine whose code is the letter `A` followed by **exactly two** characters.
=== hint
Use one `_` for each character after the A: `'A__'`.
=== starter
-- Find codes like A12 (A plus exactly two characters)
=== solution
SELECT code, game
FROM arcade_machines
WHERE code LIKE 'A__';
=== setup
CREATE TABLE arcade_machines (id INTEGER PRIMARY KEY, code TEXT, game TEXT, plays INTEGER);
INSERT INTO arcade_machines (code, game, plays) VALUES
  ('A1', 'Pixel Pinball', 310),
  ('A12', 'Galaxy Raiders', 845),
  ('B4', 'Turbo Karts', 512),
  ('A203', 'Ghost Maze', 129),
  ('A15', 'Neon Ninja', 677),
  ('B12', 'Space Bowling', 402),
  ('C21', 'Dino Dash', 233);
=== tests
code | Uses LIKE with underscores | /like\s+'a__'/i
result | Finds A12 and A15 only | SELECT code, game FROM arcade_machines WHERE code LIKE 'A__';
columns | Shows code and game | code, game
