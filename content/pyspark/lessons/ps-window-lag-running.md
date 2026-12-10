---
title: Window Functions: lag, lead and Running Totals
kind: theory_practice
xp: 15
---
=== theory
Windows also let a row look at its **neighbors** and at **running** values.

`F.lag(col, n)` reads the value `n` rows **before** the current row in the window (default 1); `F.lead(col, n)` reads ahead. At the edge of a partition there is no neighbor, so you get `null` (or a default: `F.lag("sales", 1, 0)`).

```python
w = Window.partitionBy("store").orderBy("day")
daily.withColumn("prev", F.lag("sales").over(w)) \
     .withColumn("change", F.col("sales") - F.col("prev"))
```

Aggregate functions work over windows too. **With** `orderBy`, the window is "from the first row up to the current row", which gives a running total:

```python
daily.withColumn("running", F.sum("sales").over(w))
```

**Without** `orderBy`, the window is the whole partition, handy for comparing each row to its group:

```python
store_w = Window.partitionBy("store")
daily.withColumn("share", F.col("sales") / F.sum("sales").over(store_w))
```

You can set the frame explicitly with `rowsBetween`, e.g. a 3-day moving average: `w.rowsBetween(-2, Window.currentRow)`.
=== task
For each `store`, ordered by `day`, build `trend` from `daily` with:
1. `prev`: the previous day's `sales` (`lag`).
2. `change`: `sales - prev`.
3. `running`: the running total of `sales`.
4. `pct_of_store`: `sales` divided by the store's total sales (a window **without** ordering), times 100, rounded to 1 decimal.

Sort by `store` then `day` and show it.
=== hint
Use two windows: `w = Window.partitionBy("store").orderBy("day")` and `store_w = Window.partitionBy("store")`.
=== starter
from pyspark.sql import SparkSession
from pyspark.sql import functions as F
from pyspark.sql.window import Window

spark = SparkSession.builder.appName("LagRunning").getOrCreate()
daily = spark.createDataFrame(
    [("A", 1, 100), ("A", 2, 130), ("A", 3, 70), ("B", 1, 50), ("B", 2, 50), ("B", 3, 100)],
    ["store", "day", "sales"],
)

# trend = ...
=== solution
from pyspark.sql import SparkSession
from pyspark.sql import functions as F
from pyspark.sql.window import Window

spark = SparkSession.builder.appName("LagRunning").getOrCreate()
daily = spark.createDataFrame(
    [("A", 1, 100), ("A", 2, 130), ("A", 3, 70), ("B", 1, 50), ("B", 2, 50), ("B", 3, 100)],
    ["store", "day", "sales"],
)

w = Window.partitionBy("store").orderBy("day")
store_w = Window.partitionBy("store")

trend = (daily
         .withColumn("prev", F.lag("sales").over(w))
         .withColumn("change", F.col("sales") - F.col("prev"))
         .withColumn("running", F.sum("sales").over(w))
         .withColumn("pct_of_store", F.round(F.col("sales") / F.sum("sales").over(store_w) * 100, 1))
         .orderBy("store", "day"))
trend.show()
=== tests
expr | prev is the previous day's sales | [r.prev for r in trend.collect()] == [None, 100, 130, None, 50, 50]
expr | change is sales - prev | [r.change for r in trend.collect()] == [None, 30, -60, None, 0, 50]
expr | running totals restart per store | [r.running for r in trend.collect()] == [100, 230, 300, 50, 100, 200]
expr | pct_of_store compares to the store total | [r.pct_of_store for r in trend.collect()] == [33.3, 43.3, 23.3, 25.0, 25.0, 50.0]
output | Shows the trend | +-----+---+-----+----+------+-------+------------+\n|store|day|sales|prev|change|running|pct_of_store|\n+-----+---+-----+----+------+-------+------------+\n|    A|  1|  100|null|  null|    100|        33.3|\n|    A|  2|  130| 100|    30|    230|        43.3|\n|    A|  3|   70| 130|   -60|    300|        23.3|\n|    B|  1|   50|null|  null|     50|        25.0|\n|    B|  2|   50|  50|     0|    100|        25.0|\n|    B|  3|  100|  50|    50|    200|        50.0|\n+-----+---+-----+----+------+-------+------------+
