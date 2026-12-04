---
title: Comparison Operators
kind: theory_practice
---
=== theory
`=` is just one way to compare. `WHERE` understands a whole family of operators:

| Operator | Meaning |
|---|---|
| `=` | equal to |
| `<>` or `!=` | not equal to |
| `<` / `>` | less than / greater than |
| `<=` / `>=` | at most / at least |

```sql
-- songs played at least 500 times
SELECT title FROM playlist WHERE plays >= 500;

-- everything not by Lofi Fox
SELECT title FROM playlist WHERE artist <> 'Lofi Fox';
```

They work on **text** too, comparing alphabetically: `WHERE title < 'M'` keeps titles that come before M in the alphabet. Watch the boundaries: `> 200` leaves out exactly 200, while `>= 200` keeps it.

Today's table is `playlist`, where `seconds` is the length of each song.
=== task
From `playlist`, show the `title` and `seconds` of every song that is **longer than 210 seconds** (exactly 210 does not count).
=== hint
Use `>` in the `WHERE` clause: `WHERE seconds > 210`.
=== starter
-- Songs longer than 210 seconds
SELECT title, seconds FROM playlist;
=== solution
SELECT title, seconds
FROM playlist
WHERE seconds > 210;
=== setup
CREATE TABLE playlist (id INTEGER PRIMARY KEY, title TEXT, artist TEXT, seconds INTEGER, plays INTEGER);
INSERT INTO playlist (title, artist, seconds, plays) VALUES
  ('Midnight Arcade', 'Synth Owls', 245, 830),
  ('Rainy Window', 'Lofi Fox', 180, 1210),
  ('Boss Battle', 'Chip Knights', 210, 455),
  ('Sunday Pancakes', 'Lofi Fox', 198, 640),
  ('Hyperdrive', 'Synth Owls', 302, 390),
  ('Pixel Garden', 'Chip Knights', 226, 712);
=== tests
code | Uses WHERE | /\bwhere\b/i
result | Shows songs over 210 seconds | SELECT title, seconds FROM playlist WHERE seconds > 210;
columns | Columns are title and seconds | title, seconds
