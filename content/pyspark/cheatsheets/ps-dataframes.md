## Creating DataFrames and Schemas
- `spark.createDataFrame([("a", 1), ...], ["name", "n"])` builds a DataFrame from tuples; Row objects and dicts work too.
- Inferred types: `int` -> `long` (`bigint`), `float` -> `double`, `str` -> `string`, `bool` -> `boolean`; inferred columns are nullable.
- Don't mix `3` and `2.5` in one column (`CANNOT_MERGE_TYPE`); write `3.0`.
- Inspect with `df.printSchema()`, `df.columns`, `df.dtypes`, `df.schema`.
- Explicit schemas: a DDL string `"id INT, name STRING"` or `StructType([StructField("id", IntegerType(), False), ...])`.
- Explicit schemas validate values: an int for a `DoubleType` column or `None` in a non-nullable column raises an error.
- `show(n, truncate=False)`: right-aligned columns, strings cut at 20 chars, `null` for missing values.
- Rows: `r.name`, `r["name"]`, `r[0]`, `r.asDict()`; actions `collect()`, `first()`, `take(n)`, `count()`.
