---
title: UPDATE and DELETE
kind: theory_practice
xp: 10
---
=== theory
`UPDATE` changes existing rows, `DELETE` removes them. Both take a `WHERE` clause that picks the rows:
```sql
UPDATE tasks
SET done = true, priority = 'low'
WHERE id = 2;

DELETE FROM tasks
WHERE done = true;
```
**Always double-check the `WHERE`.** Without it, `UPDATE` changes **every** row and `DELETE FROM tasks;` empties the table.

A `SET` can use the row's current values: `SET views = views + 1`.

Like `INSERT`, both support `RETURNING`, so you can see exactly what changed:
```sql
DELETE FROM tasks
WHERE done
RETURNING id, title;
```
`WHERE done` is shorthand for `WHERE done = true`, because `done` is already a boolean.
=== task
The `tasks` table holds a to-do list.
1. Mark task `2` as done **and** move it to priority `low`.
2. Add 1 to the `estimate` of every task that is **not** done.
3. Delete every task that is done, returning the deleted rows' `id` and `title`.
=== hint
Step 2: `UPDATE tasks SET estimate = estimate + 1 WHERE NOT done;`. Step 3 ends with `RETURNING id, title`.
=== starter
UPDATE tasks SET done = true WHERE id = 2;
=== solution
UPDATE tasks SET done = true, priority = 'low' WHERE id = 2;

UPDATE tasks SET estimate = estimate + 1 WHERE NOT done;

DELETE FROM tasks WHERE done RETURNING id, title;
=== setup
CREATE TABLE tasks (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title TEXT NOT NULL,
  priority TEXT NOT NULL,
  estimate INTEGER NOT NULL,
  done BOOLEAN NOT NULL DEFAULT false
);
INSERT INTO tasks (title, priority, estimate, done) VALUES
  ('Write report', 'high', 3, false),
  ('Book flights', 'high', 1, false),
  ('Clean desk', 'low', 1, true),
  ('Plan sprint', 'medium', 2, false);
=== tests
code | Uses RETURNING on the delete | /delete[\s\S]*returning/i
rows | Returns the two deleted tasks | SELECT * FROM (VALUES (2, 'Book flights'), (3, 'Clean desk')) AS t(id, title);
expr | Only the two unfinished tasks remain | SELECT string_agg(title, ',' ORDER BY id) = 'Write report,Plan sprint' FROM tasks
expr | Remaining estimates went up by 1 | SELECT string_agg(estimate::text, ',' ORDER BY id) = '4,3' FROM tasks
