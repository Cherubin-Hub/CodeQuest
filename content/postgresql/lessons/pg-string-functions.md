---
title: String Functions
kind: theory_practice
xp: 10
---
=== theory
PostgreSQL has a big toolbox for text:

| Expression | Result |
|---|---|
| `UPPER('pg')`, `LOWER('PG')` | `PG`, `pg` |
| `INITCAP('ada lovelace')` | `Ada Lovelace` |
| `LENGTH('hello')` | `5` |
| `TRIM('  hi  ')` | `hi` (also `LTRIM`, `RTRIM`) |
| `'Post' \|\| 'gres'` | `Postgres` |
| `CONCAT('a', NULL, 'b')` | `ab` (`CONCAT` skips NULLs, `\|\|` doesn't) |
| `LEFT('PostgreSQL', 4)`, `RIGHT(...)` | `Post` |
| `SUBSTRING('PostgreSQL' FROM 5 FOR 3)` | `gre` (positions start at 1) |
| `REPLACE('a-b-c', '-', '/')` | `a/b/c` |
| `SPLIT_PART('ana@mail.test', '@', 2)` | `mail.test` |
| `POSITION('@' IN 'ana@mail.test')` | `4` |

Functions nest, running from the inside out:
```sql
SELECT INITCAP(TRIM('  grace hopper ')) AS name;   -- Grace Hopper
```
Cleaning messy text is one of the most common jobs in real databases. Do it in the query instead of fixing every row by hand.
=== task
Sign-up data in `users` is messy. Return:
1. `name`: `full_name` with surrounding spaces removed and each word capitalised
2. `username`: the part of `email` before the `@`, in lowercase
3. `domain`: the part of `email` after the `@`, in lowercase

Order by `name`.
=== hint
`INITCAP(TRIM(full_name))`, `LOWER(SPLIT_PART(email, '@', 1))` and `LOWER(SPLIT_PART(email, '@', 2))`.
=== starter
SELECT full_name AS name, email
FROM users;
=== solution
SELECT INITCAP(TRIM(full_name)) AS name,
       LOWER(SPLIT_PART(email, '@', 1)) AS username,
       LOWER(SPLIT_PART(email, '@', 2)) AS domain
FROM users
ORDER BY name;
=== setup
CREATE TABLE users (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL
);
INSERT INTO users (full_name, email) VALUES
  ('  grace HOPPER', 'Grace.H@Navy.Test'),
  ('alan turing  ', 'alan@bletchley.test'),
  ('ADA lovelace', 'ADA@Engine.TEST'),
  (' linus torvalds ', 'Linus@Kernel.test');
=== tests
columns | Columns are name, username, domain | name, username, domain
result | Cleaned names, usernames and domains | SELECT INITCAP(TRIM(full_name)), LOWER(SPLIT_PART(email, '@', 1)), LOWER(SPLIT_PART(email, '@', 2)) FROM users ORDER BY 1;
code | Uses SPLIT_PART (or another string function) to cut the email | /split_part|substring|position|strpos/i
