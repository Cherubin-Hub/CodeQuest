---
title: Final Challenge: Finding Inactive Customers
kind: mastery
xp: 25
gems: 5
---
=== theory
Churn reports ask "who hasn't bought anything recently?". Two groups count as inactive:

1. customers who **never** ordered (an anti join finds them),
2. customers whose **last** order is too long ago (aggregate `max(order_date)` per customer, then compare with a reference date).

Date helpers:

```python
F.to_date("order_date")                         # "2024-03-01" -> date (also: F.to_date(c, "dd/MM/yyyy"))
F.datediff(F.lit("2024-06-30"), "last_order")   # whole days between two dates (end, start)
F.max("order_date")                             # the latest date
```

Fixing the reference date (instead of using `F.current_date()`) keeps a report reproducible: re-running it next month gives the same answer.
=== task
The reference date is `"2024-06-30"`; a customer is inactive if their last order is **more than 90 days** before it, or if they have never ordered.

1. `last_orders`: per `customer_id`, `last_order` = the latest `order_date` (convert `order_date` with `F.to_date` first).
2. `stale`: customers (join `customers` with `last_orders`) whose `days_since` = `datediff("2024-06-30", last_order)` is greater than `90`, selecting `customer_id`, `name`, `days_since`.
3. `never`: customers with no orders (`left_anti`), selecting `customer_id`, `name`, and `days_since` as a **null** integer (`F.lit(None).cast("int")`).
4. `inactive`: `stale` and `never` stacked with `unionByName`, sorted by `customer_id`. Show it.
=== hint
`F.datediff(F.lit("2024-06-30"), F.col("last_order")).alias("days_since")`
=== starter
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("Inactive").getOrCreate()
customers = spark.createDataFrame(
    [("c1", "Ines"), ("c2", "Omar"), ("c3", "Pia"), ("c4", "Rui"), ("c5", "Sam")],
    ["customer_id", "name"],
)
orders = spark.createDataFrame(
    [("o1", "c1", "2024-06-10"), ("o2", "c2", "2024-01-15"), ("o3", "c1", "2024-02-01"),
     ("o4", "c3", "2024-03-31"), ("o5", "c2", "2024-02-20"), ("o6", "c3", "2024-04-01")],
    ["order_id", "customer_id", "order_date"],
)
REF = "2024-06-30"

# 1. last_orders = ...

# 2. stale = ...

# 3. never = ...

# 4. inactive = ...
=== solution
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("Inactive").getOrCreate()
customers = spark.createDataFrame(
    [("c1", "Ines"), ("c2", "Omar"), ("c3", "Pia"), ("c4", "Rui"), ("c5", "Sam")],
    ["customer_id", "name"],
)
orders = spark.createDataFrame(
    [("o1", "c1", "2024-06-10"), ("o2", "c2", "2024-01-15"), ("o3", "c1", "2024-02-01"),
     ("o4", "c3", "2024-03-31"), ("o5", "c2", "2024-02-20"), ("o6", "c3", "2024-04-01")],
    ["order_id", "customer_id", "order_date"],
)
REF = "2024-06-30"

# 1. last_orders = ...
last_orders = (orders
               .withColumn("order_date", F.to_date("order_date"))
               .groupBy("customer_id")
               .agg(F.max("order_date").alias("last_order")))

# 2. stale = ...
stale = (customers.join(last_orders, "customer_id")
         .withColumn("days_since", F.datediff(F.lit(REF), F.col("last_order")))
         .filter(F.col("days_since") > 90)
         .select("customer_id", "name", "days_since"))

# 3. never = ...
never = (customers.join(orders, "customer_id", "left_anti")
         .select("customer_id", "name", F.lit(None).cast("int").alias("days_since")))

# 4. inactive = ...
inactive = stale.unionByName(never).orderBy("customer_id")
inactive.show()
=== tests
expr | last_order is a date column | dict(last_orders.dtypes)["last_order"] == "date"
expr | last_orders finds each customer's latest order | sorted((r.customer_id, str(r.last_order)) for r in last_orders.collect()) == [("c1", "2024-06-10"), ("c2", "2024-02-20"), ("c3", "2024-04-01")]
expr | stale finds Omar only (Pia's last order is exactly 90 days ago) | [tuple(r) for r in stale.collect()] == [("c2", "Omar", 131)]
expr | never finds customers without orders | sorted(r.name for r in never.collect()) == ["Rui", "Sam"]
expr | inactive stacks both groups | [tuple(r) for r in inactive.collect()] == [("c2", "Omar", 131), ("c4", "Rui", None), ("c5", "Sam", None)]
output | Shows the inactive customers | +-----------+----+----------+\n|customer_id|name|days_since|\n+-----------+----+----------+\n|         c2|Omar|       131|\n|         c4| Rui|      null|\n|         c5| Sam|      null|\n+-----------+----+----------+
