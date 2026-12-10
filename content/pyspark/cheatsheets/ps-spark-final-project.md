## Final Project: Sales ETL Pipeline
- **Extract**: `spark.read.csv(..., header=True, inferSchema=True)` and `spark.read.json(...)`.
- **Clean**: `dropDuplicates([...])`, `na.drop(subset=[...])`, normalize text with `trim` / `lower` / `initcap`, convert dates with `to_date`.
- **Enrich**: join the catalog, derive `revenue` and `month`.
- **Aggregate**: `groupBy(...).agg(...)` with clear aliases, sorted for presentation.
- **Rank**: `row_number()` over `Window.partitionBy(...).orderBy(F.desc(...))`, keep row 1.
- **Load**: `df.write.mode("overwrite").option("header", True).csv("out/...")`.
