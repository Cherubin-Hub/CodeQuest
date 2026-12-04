---
title: Gluing Text Together
kind: theory_practice
---
=== theory
To join pieces of text into one, SQLite uses two pipe characters, `||`. It's called **concatenation**:

```sql
SELECT 'Level ' || 12 || ' unlocked!';
```

```
'Level ' || 12 || ' unlocked!'
------------------------------
Level 12 unlocked!
(1 row)
```

You can glue columns and fixed text together in any order. Numbers are turned into text automatically, but spaces only appear if you add them yourself:

```sql
SELECT first_name || ' ' || clan AS full_name
FROM adventurers;
```

Forget the `' '` in the middle and you'd get `TovaIronroot` instead of `Tova Ironroot`. Because the result is a brand new column, it's a good habit to name it with `AS`.
=== task
The `adventurers` table lists a guild's members. Show two columns, in this order:

1. `first_name`
2. a badge named `badge` in the format `<first_name> the <title> (Lv <level>)`, for example `Tova the Brave (Lv 14)`
=== hint
Chain everything with `||`: `first_name || ' the ' || title || ' (Lv ' || level || ')'`.
=== starter
-- Build a badge for every adventurer
SELECT first_name
FROM adventurers;
=== solution
SELECT first_name,
       first_name || ' the ' || title || ' (Lv ' || level || ')' AS badge
FROM adventurers;
=== setup
CREATE TABLE adventurers (id INTEGER PRIMARY KEY, first_name TEXT, clan TEXT, title TEXT, level INTEGER);
INSERT INTO adventurers (first_name, clan, title, level) VALUES
  ('Tova', 'Ironroot', 'Brave', 14),
  ('Emrys', 'Stormfeather', 'Wise', 22),
  ('Lio', 'Quickstep', 'Swift', 8),
  ('Nessa', 'Ironroot', 'Clever', 17);
=== tests
code | Uses the || operator | /\|\|/
result | Builds every badge | SELECT first_name, first_name || ' the ' || title || ' (Lv ' || level || ')' FROM adventurers;
columns | Names the columns first_name and badge | first_name, badge
nocode | Doesn't type the badges by hand | /'Tova/i
