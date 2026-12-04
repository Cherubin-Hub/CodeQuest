---
title: Adding a Row
kind: theory_practice
---
=== theory
Empty tables are no fun. `INSERT INTO` adds a new row. Name the table, list the columns you are filling, then give the matching values in the same order:

```sql
INSERT INTO arcade_scores (player, game, score)
VALUES ('Nova', 'Space Dodge', 4200);
```

- The values line up with the columns one by one: `'Nova'` goes into `player`, `4200` into `score`.
- Text needs single quotes; numbers don't.
- Any column you leave out gets its `DEFAULT`, or `NULL` if it has none. An `INTEGER PRIMARY KEY` like `id` numbers itself, so you can skip it.

Naming the columns is a good habit: your statement still works if someone adds a column later, and anyone reading it can see exactly what goes where.

An `INSERT` doesn't print anything. Add a `SELECT` afterwards to see your new row.
=== task
The `playlist` table has three songs (see the **Tables** tab). Add a new song, naming the columns `title`, `artist` and `minutes`:

- title: `Neon Rain`
- artist: `The Pixels`
- minutes: `4`

Let `id` fill itself in.
=== hint
`INSERT INTO playlist (title, artist, minutes) VALUES (...);` with the three values in the same order.
=== starter
-- Add Neon Rain to the playlist

SELECT * FROM playlist;
=== solution
INSERT INTO playlist (title, artist, minutes)
VALUES ('Neon Rain', 'The Pixels', 4);

SELECT * FROM playlist;
=== setup
CREATE TABLE playlist (id INTEGER PRIMARY KEY, title TEXT, artist TEXT, minutes INTEGER);
INSERT INTO playlist (title, artist, minutes) VALUES
  ('Lofi Sunrise', 'Mellow Cat', 3),
  ('Boss Battle', 'Chiptune Crew', 5),
  ('Rainy Window', 'Mellow Cat', 4);
=== tests
code | Uses INSERT INTO playlist | /insert\s+into\s+playlist/i
code | Names the columns | /playlist\s*\(\s*title\s*,\s*artist\s*,\s*minutes\s*\)/i
expr | The playlist now has four songs | SELECT COUNT(*) = 4 FROM playlist
expr | Neon Rain was added correctly | SELECT COUNT(*) = 1 FROM playlist WHERE title = 'Neon Rain' AND artist = 'The Pixels' AND minutes = 4 AND id = 4
