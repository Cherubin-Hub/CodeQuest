---
title: Reading JSON and Writing Results
kind: theory_practice
xp: 15
---
=== theory
`spark.read.json(path)` reads **JSON Lines**: one JSON object per line. Its schema is always inferred:

- whole numbers become `long` (`bigint`), decimals `double`, `true`/`false` `boolean`,
- JSON arrays become `array<...>` columns and nested objects become `struct` columns,
- a key missing from some lines becomes `null` there,
- the columns are sorted **alphabetically**, not in file order.

For one big JSON array or pretty-printed objects, add `multiLine=True`.

Writing goes through `df.write`:

```python
(summary.write
    .mode("overwrite")          # or "append", "ignore", "error" (the default)
    .option("header", True)
    .csv("out/summary"))
```

The path is a **folder**, not a file: each partition writes its own `part-...` file, plus an empty `_SUCCESS` marker when the job completes. Reading the folder back (`spark.read.csv("out/summary", header=True)`) reads all parts. `df.write.json(...)` works the same way. In production, the columnar **Parquet** format (`df.write.parquet(...)`) is the usual choice; the in-browser simulator supports CSV and JSON.
=== task
`events.json` contains one event per line (it is created for you).
1. `events`: read it. Store `events.columns` in `cols`.
2. `per_user`: count events per `user` as `events` and sum `duration` as `total_duration`, sorted by `user`.
3. Write `per_user` as CSV **with a header** to the folder `out/per_user`, using mode `"overwrite"`.
4. `check`: read `out/per_user` back with `header=True, inferSchema=True`, sorted by `user`, and show it.
=== hint
JSON columns come back in alphabetical order: `duration`, `page`, `user`.
=== setup
open("events.json", "w").write('{"user": "ana", "page": "home", "duration": 12}\n{"user": "bo", "page": "cart", "duration": 30}\n{"user": "ana", "page": "cart", "duration": 8}\n{"user": "cy", "page": "home"}\n{"user": "bo", "page": "home", "duration": 5}\n')
=== starter
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("JsonWrite").getOrCreate()

# 1. events = ...   cols = ...

# 2. per_user = ...

# 3. write per_user to out/per_user

# 4. check = ...
=== solution
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("JsonWrite").getOrCreate()

# 1. events = ...   cols = ...
events = spark.read.json("events.json")
cols = events.columns

# 2. per_user = ...
per_user = (events.groupBy("user")
            .agg(F.count("*").alias("events"), F.sum("duration").alias("total_duration"))
            .orderBy("user"))

# 3. write per_user to out/per_user
per_user.write.mode("overwrite").option("header", True).csv("out/per_user")

# 4. check = ...
check = spark.read.csv("out/per_user", header=True, inferSchema=True).orderBy("user")
check.show()
=== tests
expr | JSON columns are sorted alphabetically | cols == ["duration", "page", "user"]
expr | duration is inferred as bigint | dict(events.dtypes)["duration"] == "bigint"
expr | per_user counts and sums per user | [tuple(r) for r in per_user.collect()] == [("ana", 2, 20), ("bo", 2, 35), ("cy", 1, None)]
expr | The output folder was written | __import__("os").path.exists("out/per_user/_SUCCESS")
expr | check reads the written data back | [tuple(r) for r in check.collect()] == [("ana", 2, 20), ("bo", 2, 35), ("cy", 1, None)]
output | Shows the data read back | +----+------+--------------+\n|user|events|total_duration|\n+----+------+--------------+\n| ana|     2|            20|\n|  bo|     2|            35|\n|  cy|     1|          null|\n+----+------+--------------+
