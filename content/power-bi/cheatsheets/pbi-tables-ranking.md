## Tables, Queries and Ranking
- `DEFINE MEASURE Sales[X] = ...` creates a query-only measure; then `EVALUATE ... ORDER BY col [ASC|DESC], ...`.
- `SUMMARIZECOLUMNS(groupCols..., filterTables..., "Name", expr, ...)` drops rows where all expressions are BLANK.
- `ADDCOLUMNS(table, "Name", expr)` adds columns (row context + context transition); `SELECTCOLUMNS` keeps only listed columns.
- A model expression that returns a table is a **calculated table** (computed at refresh, ignores slicers).
- `RANKX(ALL(Product[Product]), [Total Sales])` ranks against all products; guard totals with `HASONEVALUE`.
- `TOPN(n, table, orderBy [, DESC])` returns the top rows (ties included); sort the query with `ORDER BY`.
