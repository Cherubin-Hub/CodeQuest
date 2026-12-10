---
title: Adding, Renaming and Dropping Columns
kind: theory_practice
xp: 15
---
=== theory
`select` rebuilds the whole column list. When you only want to change a few columns and keep the rest, use:

```python
df.withColumn("total", F.col("qty") * F.col("price"))   # add a column (at the end)
df.withColumn("price", F.col("price") * 0.9)            # same name: replaces the column in place
df.withColumnRenamed("qty", "quantity")                 # rename (no-op if the column doesn't exist)
df.drop("internal_id", "notes")                         # remove columns (missing names are ignored)
```

DataFrames are **immutable**: every one of these returns a *new* DataFrame and leaves the original untouched. That's why you either reassign (`df = df.withColumn(...)`) or **chain** calls. Wrapping a chain in parentheses lets you put one step per line:

```python
clean = (raw
         .withColumnRenamed("cust", "customer")
         .withColumn("total", F.col("qty") * F.col("price"))
         .drop("debug_flag"))
```

`withColumn` needs a **Column** as its second argument; to add a constant, wrap it in `F.lit(...)`.
=== task
Starting from `raw`, build `clean` in one chain that:
1. renames `cust` to `customer`,
2. adds `total` = `qty * price`,
3. replaces `price` with the price rounded to 1 decimal,
4. adds a constant column `source` with the value `"web"`,
5. drops `debug`.

Then show `clean`.
=== hint
`.withColumn("price", F.round("price", 1))` and `.withColumn("source", F.lit("web"))`. Compute `total` before you round the price.
=== starter
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("AddRenameDrop").getOrCreate()
raw = spark.createDataFrame(
    [("o-1", "Ann", 2, 3.25, True), ("o-2", "Ben", 1, 10.04, False)],
    ["order_id", "cust", "qty", "price", "debug"],
)

# clean = (raw ...)
=== solution
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("AddRenameDrop").getOrCreate()
raw = spark.createDataFrame(
    [("o-1", "Ann", 2, 3.25, True), ("o-2", "Ben", 1, 10.04, False)],
    ["order_id", "cust", "qty", "price", "debug"],
)

clean = (raw
         .withColumnRenamed("cust", "customer")
         .withColumn("total", F.col("qty") * F.col("price"))
         .withColumn("price", F.round("price", 1))
         .withColumn("source", F.lit("web"))
         .drop("debug"))
clean.show()
=== tests
expr | clean has the right columns in order | clean.columns == ["order_id", "customer", "qty", "price", "total", "source"]
expr | total uses the original price | [r.total for r in clean.collect()] == [6.5, 10.04]
expr | price is rounded to 1 decimal | [r.price for r in clean.collect()] == [3.3, 10.0]
expr | source is web on every row | [r.source for r in clean.collect()] == ["web", "web"]
expr | raw is unchanged | raw.columns == ["order_id", "cust", "qty", "price", "debug"]
output | Shows clean | +--------+--------+---+-----+-----+------+\n|order_id|customer|qty|price|total|source|\n+--------+--------+---+-----+-----+------+\n|     o-1|     Ann|  2|  3.3|  6.5|   web|\n|     o-2|     Ben|  1| 10.0|10.04|   web|\n+--------+--------+---+-----+-----+------+
