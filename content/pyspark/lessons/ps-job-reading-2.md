---
title: Reading a Job: Silent Wrong Answers
kind: theory_practice
xp: 15
---
=== theory
The worst bugs don't crash: the job runs and quietly produces wrong numbers. Three classics:

- **`union` by position.** If the second DataFrame's columns are in a different order, `union` glues the wrong columns together (Spark only complains when the types can't be reconciled). `unionByName` matches columns by name.
- **The wrong join type.** An inner join silently drops rows without a match. If the report must list *every* product, start from products and use a `left` join.
- **`count("*")` after an outer join.** Unmatched rows still exist (with nulls), so `count("*")` counts them as 1. Count a column from the other side, e.g. `F.count("order_id")`, which skips nulls.

When reviewing, check the row counts at each step (`df.count()`) and spot-check one key by hand.
=== task
This job should build `report`: one row for **every** product in `products` with `units` (number of sales rows for that product, `0` if none) and `revenue` (sum of `amount`, `0.0` if none), sorted by `product`.

The sales arrive in two batches, and `batch2` has its columns in a different order. The job runs, but `report` is wrong. Find and fix the **three** bugs, then show `report`.
=== hint
Check how the batches are stacked, which side the join starts from (and its type), and what is being counted.
=== starter
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("SilentBugs").getOrCreate()
products = spark.createDataFrame([("Atlas",), ("Globe",), ("Map",)], ["product"])
batch1 = spark.createDataFrame([("Atlas", "s1", 20.0), ("Map", "s2", 5.0)], ["product", "sale_id", "amount"])
batch2 = spark.createDataFrame([("s3", "Atlas", 22.0), ("s4", "Map", 6.5)], ["sale_id", "product", "amount"])

sales = batch1.union(batch2)

report = (sales.join(products, "product", "inner")
          .groupBy("product")
          .agg(F.count("*").alias("units"), F.sum("amount").alias("revenue"))
          .na.fill({"revenue": 0.0})
          .orderBy("product"))
report.show()
=== solution
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("SilentBugs").getOrCreate()
products = spark.createDataFrame([("Atlas",), ("Globe",), ("Map",)], ["product"])
batch1 = spark.createDataFrame([("Atlas", "s1", 20.0), ("Map", "s2", 5.0)], ["product", "sale_id", "amount"])
batch2 = spark.createDataFrame([("s3", "Atlas", 22.0), ("s4", "Map", 6.5)], ["sale_id", "product", "amount"])

sales = batch1.unionByName(batch2)

report = (products.join(sales, "product", "left")
          .groupBy("product")
          .agg(F.count("sale_id").alias("units"), F.sum("amount").alias("revenue"))
          .na.fill({"revenue": 0.0})
          .orderBy("product"))
report.show()
=== tests
code | Stacks the batches by name | /unionByName\(/
expr | report lists every product | [r.product for r in report.collect()] == ["Atlas", "Globe", "Map"]
expr | units counts only real sales | [r.units for r in report.collect()] == [2, 0, 2]
expr | revenue is summed per product | [r.revenue for r in report.collect()] == [42.0, 0.0, 11.5]
output | Shows the report | +-------+-----+-------+\n|product|units|revenue|\n+-------+-----+-------+\n|  Atlas|    2|   42.0|\n|  Globe|    0|    0.0|\n|    Map|    2|   11.5|\n+-------+-----+-------+
