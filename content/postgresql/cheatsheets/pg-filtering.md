## Filtering and Sorting
- Clause order: `SELECT ... FROM ... WHERE ... ORDER BY ... LIMIT n OFFSET m`.
- Compare with `= <> < <= > >=`; combine with `AND`, `OR`, `NOT` and parentheses; shortcuts `BETWEEN a AND b`, `IN (...)`.
- `ORDER BY col DESC, other` sorts. Without `ORDER BY`, row order is not guaranteed.
- `LIKE` is case-sensitive; `ILIKE` ignores case. `%` = any characters, `_` = exactly one.
- `NULL` = unknown: `x = NULL` is never true. Use `IS NULL` / `IS NOT NULL` (or `IS DISTINCT FROM`).
- `COALESCE(a, b, ...)` returns the first non-NULL value. Great for fallbacks like `COALESCE(bonus, 0)`.
- NULLs sort last ascending; change it with `NULLS FIRST` / `NULLS LAST`.
