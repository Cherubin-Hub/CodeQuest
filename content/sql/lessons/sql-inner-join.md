---
title: INNER JOIN
kind: theory_practice
---
=== theory
Looking up ids by hand gets old fast. A **join** lets SQL do it for you: it glues rows from two tables together wherever a condition is true.

```sql
SELECT heroes.name, guilds.name
FROM heroes
INNER JOIN guilds ON heroes.guild_id = guilds.id;
```

How to read it:

- `FROM heroes` starts with the heroes table.
- `INNER JOIN guilds` brings in the guilds table.
- `ON heroes.guild_id = guilds.id` says which rows belong together.

Because both tables have a `name` column, write `table.column` to say which one you mean.

An **inner** join only keeps rows that found a partner. A hero whose `guild_id` is `NULL` (or points at a guild that doesn't exist) simply drops out of the result. Plain `JOIN` means the same thing as `INNER JOIN`.
=== task
Join `heroes` with `guilds`. Show two columns: the hero's `name`, then the guild's `name`. Sort by the hero's name (A to Z).
=== hint
Use `INNER JOIN guilds ON heroes.guild_id = guilds.id` and finish with `ORDER BY heroes.name`.
=== starter
SELECT name, guild_id
FROM heroes;
=== solution
SELECT heroes.name, guilds.name
FROM heroes
INNER JOIN guilds ON heroes.guild_id = guilds.id
ORDER BY heroes.name;
=== setup
CREATE TABLE guilds (id INTEGER PRIMARY KEY, name TEXT, hall TEXT);
INSERT INTO guilds (id, name, hall) VALUES
  (1, 'Silver Owls', 'North Tower'),
  (2, 'Ember Fangs', 'Lava Forge'),
  (3, 'Tide Callers', 'Harbor Keep');
CREATE TABLE heroes (id INTEGER PRIMARY KEY, name TEXT, level INTEGER, guild_id INTEGER);
INSERT INTO heroes (id, name, level, guild_id) VALUES
  (1, 'Zara', 14, 2),
  (2, 'Finn', 8, 1),
  (3, 'Odette', 11, 3),
  (4, 'Kip', 3, NULL),
  (5, 'Bruno', 9, 2);
=== tests
code | Uses JOIN | /\bjoin\b/i
code | Matches rows with ON | /\bon\b/i
result | Hero and guild names, sorted by hero | SELECT heroes.name, guilds.name FROM heroes INNER JOIN guilds ON heroes.guild_id = guilds.id ORDER BY heroes.name;
