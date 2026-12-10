---
title: Mastery: Monthly Sales Summary
kind: mastery
xp: 25
gems: 5
---
=== theory
Real reports combine everything so far: derive columns, filter, group, aggregate, then sort. A typical shape:

```python
report = (orders
          .withColumn("revenue", F.col("qty") * F.col("price"))   # derive
          .filter(F.col("status") == "paid")                       # keep what counts
          .groupBy("month", "category")                            # group
          .agg(F.sum("revenue").alias("revenue"))                  # summarize
          .orderBy("month", F.desc("revenue")))                    # present
```

Date columns have helper functions too: `F.year(c)`, `F.month(c)` and `F.dayofmonth(c)` pull out the parts of a `date` value, and `F.date_format(c, "yyyy-MM")` formats it as text. (A string like `"2024-03-15"` is converted to a date automatically.)

Filter **before** you group: fewer rows means less data to shuffle.
=== task
Build `summary` from `orders`:
1. Keep only orders whose `status` is `"paid"`.
2. Add `month` with `F.date_format("order_date", "yyyy-MM")` and `revenue` = `qty * price`.
3. Group by `month` and `category`, and compute `orders` (row count) and `revenue` (sum of revenue, rounded to 2 decimals).
4. Sort by `month` ascending, then `revenue` descending.

Show `summary`.
=== hint
Round inside `agg`: `F.round(F.sum("revenue"), 2).alias("revenue")`.
=== starter
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("MonthlySummary").getOrCreate()
orders = spark.createDataFrame(
    [("2024-01-04", "Books", 2, 12.5, "paid"), ("2024-01-09", "Games", 1, 59.99, "paid"),
     ("2024-01-15", "Books", 1, 30.0, "refunded"), ("2024-01-21", "Books", 3, 8.0, "paid"),
     ("2024-02-02", "Games", 2, 49.5, "paid"), ("2024-02-11", "Books", 1, 15.0, "paid"),
     ("2024-02-18", "Games", 1, 20.0, "cancelled")],
    ["order_date", "category", "qty", "price", "status"],
)

# summary = ...
=== solution
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("MonthlySummary").getOrCreate()
orders = spark.createDataFrame(
    [("2024-01-04", "Books", 2, 12.5, "paid"), ("2024-01-09", "Games", 1, 59.99, "paid"),
     ("2024-01-15", "Books", 1, 30.0, "refunded"), ("2024-01-21", "Books", 3, 8.0, "paid"),
     ("2024-02-02", "Games", 2, 49.5, "paid"), ("2024-02-11", "Books", 1, 15.0, "paid"),
     ("2024-02-18", "Games", 1, 20.0, "cancelled")],
    ["order_date", "category", "qty", "price", "status"],
)

summary = (orders
           .filter(F.col("status") == "paid")
           .withColumn("month", F.date_format("order_date", "yyyy-MM"))
           .withColumn("revenue", F.col("qty") * F.col("price"))
           .groupBy("month", "category")
           .agg(F.count("*").alias("orders"),
                F.round(F.sum("revenue"), 2).alias("revenue"))
           .orderBy("month", F.desc("revenue")))
summary.show()
=== tests
expr | summary has month, category, orders, revenue | summary.columns == ["month", "category", "orders", "revenue"]
expr | refunded and cancelled orders are excluded | sum(r.orders for r in summary.collect()) == 5
expr | rows are summarized and sorted | [tuple(r) for r in summary.collect()] == [("2024-01", "Games", 1, 59.99), ("2024-01", "Books", 2, 49.0), ("2024-02", "Games", 1, 99.0), ("2024-02", "Books", 1, 15.0)]
output | Shows the summary | +-------+--------+------+-------+\n|  month|category|orders|revenue|\n+-------+--------+------+-------+\n|2024-01|   Games|     1|  59.99|\n|2024-01|   Books|     2|   49.0|\n|2024-02|   Games|     1|   99.0|\n|2024-02|   Books|     1|   15.0|\n+-------+--------+------+-------+
