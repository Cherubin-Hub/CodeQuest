## Reading Files and RDDs
- `spark.read.csv(path, header=True, inferSchema=True)`; without inferSchema all columns are strings; empty fields -> null.
- Prefer an explicit schema for real jobs: `spark.read.csv(path, header=True, schema="id INT, ...")`.
- `spark.read.json(path)` reads JSON Lines; columns are sorted alphabetically, whole numbers are `bigint`.
- `spark.read.text(path)` gives one `value` column per line; `sc.textFile(path)` gives an RDD of lines.
- `df.write.mode("overwrite").option("header", True).csv("out/folder")` writes a folder of `part-...` files plus `_SUCCESS`.
- RDDs: `map`, `filter`, `flatMap` (lazy); `collect`, `count`, `reduce`, `take` (actions).
- Pair RDDs: `reduceByKey(f)`, `mapValues(f)`, `sortByKey()`; reduce functions must be associative.
- Word count: `flatMap(split)` -> `map(lambda w: (w, 1))` -> `reduceByKey(add)`, or `explode(split(...))` + `groupBy().count()`.
