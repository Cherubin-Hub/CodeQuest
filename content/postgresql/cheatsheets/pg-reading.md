## Project Reading
- Run the query and read the error: PostgreSQL usually names the exact column or constraint.
- Read in execution order: `FROM`/`JOIN` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` → `ORDER BY` → `LIMIT`.
- "must appear in the GROUP BY clause": group the column or aggregate it. Aggregate conditions go in `HAVING`, not `WHERE`.
- `"active"` is a column name, while `'active'` is text. `= NULL` silently matches nothing, so use `IS NULL`.
- `<> 'x'` skips NULL rows; `IS DISTINCT FROM 'x'` keeps them.
- Review migrations rule by rule: `NOT NULL`, `UNIQUE`, `REFERENCES`, the right type, and every `CHECK` direction.
- With `LEFT JOIN`, filters on the right table belong in `ON`. In `WHERE` they turn it into an inner join.
