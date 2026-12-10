## Changing Data
- `INSERT INTO t (a, b) VALUES (1, 'x'), (2, 'y');` inserts many rows at once.
- `RETURNING id, ...` (or `RETURNING *`) hands back the rows an `INSERT`, `UPDATE` or `DELETE` touched.
- `UPDATE t SET col = col + 1, other = 'v' WHERE ...;` and `DELETE FROM t WHERE ...;`. Without `WHERE` they hit every row.
- Upsert: `INSERT ... ON CONFLICT (key) DO NOTHING;`
- Or: `ON CONFLICT (key) DO UPDATE SET qty = t.qty + EXCLUDED.qty;` where `EXCLUDED` is the row you tried to insert.
- `ON CONFLICT` needs a `PRIMARY KEY` or `UNIQUE` constraint on the conflict columns, and it's atomic.
