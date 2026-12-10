---
title: Aggregating with agg()
kind: theory_practice
xp: 15
---
=== theory
`agg(...)` computes several aggregates per group in one pass and lets you name each one:

```python
from pyspark.sql import functions as F

(sales.groupBy("region")
      .agg(F.count("*").alias("orders"),
           F.sum("amount").alias("revenue"),
           F.round(F.avg("amount"), 2).alias("avg_order"),
           F.countDistinct("customer").alias("customers"),
           F.max("amount").alias("biggest")))
```

Common aggregate functions:

| Function | Meaning |
|---|---|
| `F.count("*")` | number of rows (`F.count("col")` skips nulls) |
| `F.sum`, `F.avg` / `F.mean`, `F.min`, `F.max` | the usual statistics (nulls are ignored) |
| `F.countDistinct("col")` | number of different values |
| `F.collect_list("col")` / `F.collect_set("col")` | gather values into an array (set = no duplicates) |
| `F.first("col")` | a value from the group |

Calling `agg` directly on a DataFrame (no `groupBy`) aggregates the **whole** table into one row:

```python
totals = sales.agg(F.sum("amount").alias("total"), F.count("*").alias("n"))
print(totals.first().total)
```

To filter on an aggregate (SQL's `HAVING`), just `filter` the result: `.filter(F.col("revenue") > 1000)`.
=== task
1. `stats`: per `region`, compute `orders` (row count), `revenue` (sum of `amount`), `avg_order` (average `amount` rounded to 2 decimals) and `customers` (distinct `customer` count). Keep only regions with `revenue` of at least `200`, sorted by `revenue` descending. Show it.
2. `grand_total`: the sum of all `amount` values as a plain Python number (aggregate the whole DataFrame, then read the value from `first()`).
=== hint
`sales.agg(F.sum("amount").alias("total")).first().total`
=== starter
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("Agg").getOrCreate()
sales = spark.createDataFrame(
    [("East", "ana", 120), ("West", "bo", 300), ("East", "cy", 80), ("North", "ana", 50),
     ("West", "bo", 215), ("East", "ana", 45), ("North", "dee", 60)],
    ["region", "customer", "amount"],
)

# 1. stats = ...

# 2. grand_total = ...
=== solution
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("Agg").getOrCreate()
sales = spark.createDataFrame(
    [("East", "ana", 120), ("West", "bo", 300), ("East", "cy", 80), ("North", "ana", 50),
     ("West", "bo", 215), ("East", "ana", 45), ("North", "dee", 60)],
    ["region", "customer", "amount"],
)

# 1. stats = ...
stats = (sales.groupBy("region")
         .agg(F.count("*").alias("orders"),
              F.sum("amount").alias("revenue"),
              F.round(F.avg("amount"), 2).alias("avg_order"),
              F.countDistinct("customer").alias("customers"))
         .filter(F.col("revenue") >= 200)
         .orderBy(F.desc("revenue")))
stats.show()

# 2. grand_total = ...
grand_total = sales.agg(F.sum("amount").alias("total")).first().total
=== tests
expr | stats has the requested columns | stats.columns == ["region", "orders", "revenue", "avg_order", "customers"]
expr | stats keeps regions with revenue >= 200, biggest first | [tuple(r) for r in stats.collect()] == [("West", 2, 515, 257.5, 1), ("East", 3, 245, 81.67, 2)]
expr | grand_total is 870 | grand_total == 870
code | Uses agg | /\.agg\(/
output | Shows the stats | +------+------+-------+---------+---------+\n|region|orders|revenue|avg_order|customers|\n+------+------+-------+---------+---------+\n|  West|     2|    515|    257.5|        1|\n|  East|     3|    245|    81.67|        2|\n+------+------+-------+---------+---------+
