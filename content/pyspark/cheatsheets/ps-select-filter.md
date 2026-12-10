## Selecting and Filtering
- `from pyspark.sql import functions as F`; refer to columns as `"name"`, `F.col("name")`, `df.name` or `df["name"]`.
- `df.select("a", F.col("b").alias("bee"))`; `df.selectExpr("a", "b * 2 AS double_b")`.
- `df.filter(F.col("x") > 5)` / `df.where("x > 5 AND y = 'z'")`: `filter` and `where` are the same.
- Combine conditions with `&`, `|`, `~` and parentheses, never `and` / `or` / `not`.
- `isin(...)`, `between(lo, hi)` (inclusive), `isNull()`, `isNotNull()`.
- Text matching: `contains`, `startswith`, `endswith`, `like("A%")` (`%` any chars, `_` one char).
- Unknown columns raise `AnalysisException` (`UNRESOLVED_COLUMN`) right away, even before an action.
