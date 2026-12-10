---
title: Grouping Data
kind: theory_practice
xp: 15
---
=== theory
`groupBy(...)` collects rows with the same key so you can summarize each group. On its own it returns a `GroupedData` object (not a DataFrame); you finish it with an aggregation:

```python
sales.groupBy("region").count()             # rows per region, column named "count"
sales.groupBy("region").sum("amount")       # column named "sum(amount)"
sales.groupBy("region").avg("amount")       # "avg(amount)"  (always a double)
sales.groupBy("region").max("amount")       # "max(amount)"; also min(...)
sales.groupBy("region", "product").count()  # group by several columns
```

```
+------+-----+
|region|count|
+------+-----+
|  East|    3|
|  West|    2|
+------+-----+
```

Under the hood each executor pre-aggregates its own partitions, then Spark **shuffles** the partial results so all rows of a key meet on one executor. That's why group results come back in **no particular order**: always add `orderBy` when you show or test them.

The result is a regular DataFrame, so you can keep transforming it: `.withColumnRenamed("sum(amount)", "revenue")`, filter it, sort it...
=== task
1. `per_region`: the number of orders per `region`, sorted by `region`. Show it.
2. `revenue`: the sum of `amount` per `region`, with the sum column renamed to `revenue`, sorted by `revenue` descending.
3. `per_pair`: the number of orders per `region` and `product`, sorted by `region` then `product`.
=== hint
`sales.groupBy("region").sum("amount").withColumnRenamed("sum(amount)", "revenue")`
=== starter
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("GroupBy").getOrCreate()
sales = spark.createDataFrame(
    [("East", "Tea", 120), ("West", "Coffee", 300), ("East", "Coffee", 80),
     ("North", "Tea", 50), ("West", "Tea", 210), ("East", "Tea", 40)],
    ["region", "product", "amount"],
)

# 1. per_region = ...

# 2. revenue = ...

# 3. per_pair = ...
=== solution
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("GroupBy").getOrCreate()
sales = spark.createDataFrame(
    [("East", "Tea", 120), ("West", "Coffee", 300), ("East", "Coffee", 80),
     ("North", "Tea", 50), ("West", "Tea", 210), ("East", "Tea", 40)],
    ["region", "product", "amount"],
)

# 1. per_region = ...
per_region = sales.groupBy("region").count().orderBy("region")
per_region.show()

# 2. revenue = ...
revenue = (sales.groupBy("region").sum("amount")
           .withColumnRenamed("sum(amount)", "revenue")
           .orderBy(F.desc("revenue")))

# 3. per_pair = ...
per_pair = sales.groupBy("region", "product").count().orderBy("region", "product")
=== tests
expr | per_region counts orders | [tuple(r) for r in per_region.collect()] == [("East", 3), ("North", 1), ("West", 2)]
expr | revenue has region and revenue columns | revenue.columns == ["region", "revenue"]
expr | revenue is summed and sorted | [tuple(r) for r in revenue.collect()] == [("West", 510), ("East", 240), ("North", 50)]
expr | per_pair counts region/product pairs | [tuple(r) for r in per_pair.collect()] == [("East", "Coffee", 1), ("East", "Tea", 2), ("North", "Tea", 1), ("West", "Coffee", 1), ("West", "Tea", 1)]
output | Shows orders per region | +------+-----+\n|region|count|\n+------+-----+\n|  East|    3|\n| North|    1|\n|  West|    2|\n+------+-----+
