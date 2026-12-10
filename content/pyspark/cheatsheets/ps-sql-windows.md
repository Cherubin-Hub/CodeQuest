## Spark SQL and Window Functions
- `df.createOrReplaceTempView("t")`, then `spark.sql("SELECT ... FROM t")` returns a DataFrame.
- SQL supports WHERE, GROUP BY, HAVING, ORDER BY, LIMIT, JOINs with table aliases, CASE WHEN, and CTEs (`WITH x AS (...)`).
- SQL and DataFrame code compile to the same plan.
- `w = Window.partitionBy("k").orderBy(F.desc("v"))`, then `F.row_number().over(w)`, `F.rank()`, `F.dense_rank()`.
- `F.lag(c, n)` / `F.lead(c, n)` read neighbors (null at the edges).
- `F.sum(c).over(w)` with orderBy = running total; with `Window.partitionBy("k")` only = group total.
- Top N per group: rank in a window, then filter `rank <= N`. In SQL: `ROW_NUMBER() OVER (PARTITION BY ... ORDER BY ...)` inside a CTE.
