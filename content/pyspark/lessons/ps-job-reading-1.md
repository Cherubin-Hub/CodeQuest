---
title: Reading a Job: Fixing a Broken Filter
kind: theory_practice
xp: 15
---
=== theory
A large part of data engineering is reading jobs someone else wrote and fixing them. When a PySpark job misbehaves, check these usual suspects first:

1. **Python `and` / `or` / `not` on Columns.** They raise `CANNOT_CONVERT_COLUMN_INTO_BOOL`; use `&`, `|`, `~` with parentheses.
2. **Comparing with `None`.** `F.col("x") == None` is never true; use `isNull()` / `isNotNull()`.
3. **Forgetting to reassign.** `df.withColumn(...)` on its own line does nothing: DataFrames are immutable, so write `df = df.withColumn(...)`.
4. **Operator precedence.** `F.col("a") > 1 & F.col("b") < 5` is parsed as `F.col("a") > (1 & F.col("b")) < 5`; wrap each comparison.

Read the job top to bottom, predict what each step produces, and compare with the expected result before you change anything.
=== task
The job below should produce `result`: the **shipped** orders (`status == "shipped"`) with a non-null `tracking` code and `weight_kg` over `1.0`, with an added `express` column (`True` when `weight_kg < 5`), selecting `order_id`, `weight_kg`, `express`, sorted by `order_id`.

It has **three** bugs. Fix them without rewriting the whole job, then show `result`.
=== hint
Look for `and`, `!= None`, and a `withColumn` whose result is thrown away.
=== starter
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("FixFilter").getOrCreate()
orders = spark.createDataFrame(
    [("o1", "shipped", "TRK1", 2.5), ("o2", "pending", None, 3.0), ("o3", "shipped", None, 4.0),
     ("o4", "shipped", "TRK4", 0.5), ("o5", "shipped", "TRK5", 12.0)],
    ["order_id", "status", "tracking", "weight_kg"],
)

shipped = orders.filter((F.col("status") == "shipped") and (F.col("weight_kg") > 1.0))
shipped = shipped.filter(F.col("tracking") != None)
shipped.withColumn("express", F.col("weight_kg") < 5)

result = shipped.select("order_id", "weight_kg", "express").orderBy("order_id")
result.show()
=== solution
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("FixFilter").getOrCreate()
orders = spark.createDataFrame(
    [("o1", "shipped", "TRK1", 2.5), ("o2", "pending", None, 3.0), ("o3", "shipped", None, 4.0),
     ("o4", "shipped", "TRK4", 0.5), ("o5", "shipped", "TRK5", 12.0)],
    ["order_id", "status", "tracking", "weight_kg"],
)

shipped = orders.filter((F.col("status") == "shipped") & (F.col("weight_kg") > 1.0))
shipped = shipped.filter(F.col("tracking").isNotNull())
shipped = shipped.withColumn("express", F.col("weight_kg") < 5)

result = shipped.select("order_id", "weight_kg", "express").orderBy("order_id")
result.show()
=== tests
nocode | No Python and between Columns | /\)\s+and\s+\(/
nocode | No comparison with None | /[!=]=\s*None/
expr | result has the three columns | result.columns == ["order_id", "weight_kg", "express"]
expr | result keeps shipped, tracked orders over 1 kg | [tuple(r) for r in result.collect()] == [("o1", 2.5, True), ("o5", 12.0, False)]
output | Shows the result | +--------+---------+-------+\n|order_id|weight_kg|express|\n+--------+---------+-------+\n|      o1|      2.5|   true|\n|      o5|     12.0|  false|\n+--------+---------+-------+
