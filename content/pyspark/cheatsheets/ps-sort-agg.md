## Sorting and Aggregations
- `orderBy("a", F.desc("b"))` or `orderBy(F.col("a").asc(), F.col("b").desc())`; nulls first ascending, last descending.
- `limit(n)` (transformation) vs `take(n)` (action); `distinct()`, `dropDuplicates(["col"])`.
- `groupBy("k").count()` / `.sum("x")` / `.avg("x")` / `.min` / `.max` give columns like `count`, `sum(x)`, `avg(x)`.
- `groupBy("k").agg(F.sum("x").alias("total"), F.countDistinct("y").alias("n"))` for named, multiple aggregates.
- `df.agg(...)` without groupBy aggregates the whole table into one row.
- Filter aggregated results (SQL HAVING) with `.filter(...)` after `agg`.
- Group and join results have no guaranteed order: always `orderBy` before showing or testing.
- Dates: `F.year`, `F.month`, `F.date_format(c, "yyyy-MM")`.
