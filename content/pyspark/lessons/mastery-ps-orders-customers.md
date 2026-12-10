---
title: Mastery: Customer Spending Report
kind: mastery
xp: 25
gems: 5
---
=== theory
A classic reporting pattern: start from the **dimension** table (customers), left-join the **facts** (orders) so nobody is lost, aggregate, and replace the nulls that the join created.

```python
report = (customers
          .join(orders, "customer_id", "left")
          .groupBy("customer_id", "name")
          .agg(F.count("order_id").alias("orders"),       # count(col) skips nulls -> 0 for no orders
               F.sum("amount").alias("spent"))            # sum of only nulls is null...
          .na.fill({"spent": 0.0}))                       # ...so fill it
```

Note `F.count("order_id")` instead of `F.count("*")`: a customer without orders still has one joined row (with nulls), and `count("*")` would wrongly count it as 1.
=== task
Build `report` with one row per customer (including those without orders):
1. Left-join `customers` with `orders` on `customer_id`.
2. Group by `customer_id`, `name`, and `country`; compute `orders` (count of `order_id`) and `spent` (sum of `amount`).
3. Fill a null `spent` with `0.0`.
4. Add `tier`: `"gold"` when `spent >= 100`, `"silver"` when `spent > 0`, otherwise `"none"`.
5. Sort by `spent` descending, then `name` ascending.

Show `report`.
=== hint
Do the `na.fill` **before** `withColumn("tier", ...)` so customers without orders end up as `"none"`.
=== starter
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("SpendingReport").getOrCreate()
customers = spark.createDataFrame(
    [("c1", "Ines", "PT"), ("c2", "Omar", "EG"), ("c3", "Pia", "SE"), ("c4", "Rui", "PT")],
    ["customer_id", "name", "country"],
)
orders = spark.createDataFrame(
    [("o1", "c1", 80.0), ("o2", "c2", 25.0), ("o3", "c1", 45.5), ("o4", "c3", 12.0), ("o5", "c2", 5.0)],
    ["order_id", "customer_id", "amount"],
)

# report = ...
=== solution
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("SpendingReport").getOrCreate()
customers = spark.createDataFrame(
    [("c1", "Ines", "PT"), ("c2", "Omar", "EG"), ("c3", "Pia", "SE"), ("c4", "Rui", "PT")],
    ["customer_id", "name", "country"],
)
orders = spark.createDataFrame(
    [("o1", "c1", 80.0), ("o2", "c2", 25.0), ("o3", "c1", 45.5), ("o4", "c3", 12.0), ("o5", "c2", 5.0)],
    ["order_id", "customer_id", "amount"],
)

report = (customers
          .join(orders, "customer_id", "left")
          .groupBy("customer_id", "name", "country")
          .agg(F.count("order_id").alias("orders"),
               F.sum("amount").alias("spent"))
          .na.fill({"spent": 0.0})
          .withColumn("tier",
                      F.when(F.col("spent") >= 100, "gold")
                       .when(F.col("spent") > 0, "silver")
                       .otherwise("none"))
          .orderBy(F.desc("spent"), "name"))
report.show()
=== tests
expr | report has one row per customer | report.count() == 4
expr | report columns are in order | report.columns == ["customer_id", "name", "country", "orders", "spent", "tier"]
expr | Rui has 0 orders and 0.0 spent | [(r.orders, r.spent, r.tier) for r in report.collect() if r.name == "Rui"] == [(0, 0.0, "none")]
expr | rows are aggregated, tiered and sorted | [(r.name, r.orders, r.spent, r.tier) for r in report.collect()] == [("Ines", 2, 125.5, "gold"), ("Omar", 2, 30.0, "silver"), ("Pia", 1, 12.0, "silver"), ("Rui", 0, 0.0, "none")]
output | Shows the report | +-----------+----+-------+------+-----+------+\n|customer_id|name|country|orders|spent|  tier|\n+-----------+----+-------+------+-----+------+\n|         c1|Ines|     PT|     2|125.5|  gold|\n|         c2|Omar|     EG|     2| 30.0|silver|\n|         c3| Pia|     SE|     1| 12.0|silver|\n|         c4| Rui|     PT|     0|  0.0|  none|\n+-----------+----+-------+------+-----+------+
