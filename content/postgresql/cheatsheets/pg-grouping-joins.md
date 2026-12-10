## Grouping, Joins, and CTEs
- Aggregates: `COUNT(*)`, `COUNT(col)` (skips NULLs), `SUM`, `AVG`, `MIN`, `MAX`; round averages with `ROUND(AVG(x), 2)`.
- `GROUP BY` makes one row per group. Every selected column must be grouped or aggregated.
- `WHERE` filters rows before grouping; `HAVING` filters groups after (it can use aggregates).
- `JOIN ... ON` keeps matches only; `LEFT JOIN` keeps every left row and fills missing right columns with NULL.
- With `LEFT JOIN`, count matches with `COUNT(right.id)` and fill sums with `COALESCE(SUM(...), 0)`.
- Subqueries: `WHERE price > (SELECT AVG(price) FROM t)`, `WHERE id IN (SELECT ...)`, `WHERE NOT EXISTS (SELECT 1 ...)`.
- CTE: `WITH name AS (SELECT ...), other AS (...) SELECT ... FROM name;` names steps so you can read them top to bottom.
