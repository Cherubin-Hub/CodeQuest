## Columns and Expressions
- Arithmetic on columns: `F.col("qty") * F.col("price")`; `/` always returns a double; null in -> null out.
- `F.lit(value)` for constants; `F.round(c, 2)` rounds half up; `c.cast("int")` (bad text -> null).
- `withColumn(name, col)` adds or replaces; `withColumnRenamed(old, new)`; `drop(*names)`.
- DataFrames are immutable: reassign or chain inside parentheses.
- `F.when(cond, v).when(...).otherwise(default)`: the first true branch wins; no `otherwise` -> null.
- Strings: `trim`, `upper`, `lower`, `initcap`, `length`, `substring(c, pos, len)` (1-based), `concat`, `concat_ws(sep, ...)`, `split`, `regexp_replace`.
