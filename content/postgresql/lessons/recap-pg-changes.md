---
title: Recap: Newsletter Cleanup
kind: mastery
xp: 25
gems: 5
---
=== theory
Quick recap of the chapter:

- `INSERT INTO t (cols) VALUES (...), (...)` adds rows; leave out identity and default columns.
- `RETURNING` hands back the rows an `INSERT`, `UPDATE` or `DELETE` touched.
- `UPDATE t SET col = value WHERE ...` and `DELETE FROM t WHERE ...` always need a careful `WHERE`.
- `ON CONFLICT (col) DO NOTHING` skips duplicates; `DO UPDATE SET col = EXCLUDED.col` merges them.

You can mix fixed values with `EXCLUDED` in an upsert: `SET name = EXCLUDED.name, active = true`.
=== task
The `subscribers` table has a `UNIQUE` email column.
1. Upsert these signups in one statement: (`ana@mail.test`, `Ana Silva`), (`raj@mail.test`, `Raj`), (`zoe@mail.test`, `Zoe`). If the email already exists, replace the name with the new one and set `active` to `true`.
2. Delete every subscriber who is still not active.
3. Return `email` and `name` of all subscribers, ordered by `email`.
=== hint
`ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name, active = true`, then `DELETE FROM subscribers WHERE NOT active;`
=== starter
-- 1. upsert the three signups
-- 2. delete inactive subscribers
-- 3. email | name, ordered by email
=== solution
INSERT INTO subscribers (email, name)
VALUES ('ana@mail.test', 'Ana Silva'), ('raj@mail.test', 'Raj'), ('zoe@mail.test', 'Zoe')
ON CONFLICT (email) DO UPDATE
SET name = EXCLUDED.name, active = true;

DELETE FROM subscribers WHERE NOT active;

SELECT email, name FROM subscribers ORDER BY email;
=== setup
CREATE TABLE subscribers (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  active BOOLEAN NOT NULL DEFAULT true
);
INSERT INTO subscribers (email, name, active) VALUES
  ('ana@mail.test', 'Ana', false),
  ('bo@mail.test', 'Bo', false),
  ('cy@mail.test', 'Cy', true),
  ('raj@mail.test', 'Raj K', true);
=== tests
code | Uses ON CONFLICT | /on\s+conflict/i
expr | No inactive subscribers remain | SELECT count(*) = 0 FROM subscribers WHERE NOT active
expr | Ana was reactivated (not deleted and re-added) | SELECT id = 1 FROM subscribers WHERE email = 'ana@mail.test'
result | Final subscriber list | SELECT * FROM (VALUES ('ana@mail.test', 'Ana Silva'), ('cy@mail.test', 'Cy'), ('raj@mail.test', 'Raj'), ('zoe@mail.test', 'Zoe')) AS t(email, name);
