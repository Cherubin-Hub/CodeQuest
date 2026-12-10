---
title: Left, Right and Full Outer Joins
kind: theory_practice
xp: 15
---
=== theory
Outer joins keep rows **without** a match and fill the missing side with `null`. Pass the join type as the third argument:

| `how` | Keeps |
|---|---|
| `"inner"` (default) | only matching rows |
| `"left"` / `"left_outer"` | every left row; unmatched ones get nulls on the right |
| `"right"` / `"right_outer"` | every right row; unmatched ones get nulls on the left |
| `"outer"` / `"full"` / `"full_outer"` | every row from both sides |

```python
customers.join(orders, "customer_id", "left")
```
```
+-----------+----+--------+
|customer_id|name|order_id|
+-----------+----+--------+
|         c1|Ines|      o1|
|         c3| Pia|    null|   <- Pia has no orders but is kept
+-----------+----+--------+
```

A left join followed by `filter(F.col("order_id").isNull())` finds customers who never ordered. With a full outer join on a column name, the key column takes whichever side is present, so it is never null for matched or unmatched rows.

Outer joins are where `null` values usually enter a pipeline, so you'll often clean them right after (next lessons).
=== task
1. `all_customers`: a **left** join of `customers` with `orders` on `customer_id`, selecting `name` and `order_id`, sorted by `name` then `order_id`. Show it.
2. `no_orders`: names of customers with no orders (left join, then filter on a null `order_id`), selecting only `name`.
3. `everything`: a **full outer** join of `customers` and `orders` on `customer_id`, selecting `customer_id`, `name`, `order_id`, sorted by `customer_id` then `order_id`.
=== hint
In Spark, nulls sort first in ascending order, but here every `name` and `customer_id` is present, so sorting by them is safe.
=== starter
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("OuterJoins").getOrCreate()
customers = spark.createDataFrame([("c1", "Ines"), ("c2", "Omar"), ("c3", "Pia")], ["customer_id", "name"])
orders = spark.createDataFrame([("o1", "c1"), ("o2", "c2"), ("o3", "c1"), ("o4", "c9")], ["order_id", "customer_id"])

# 1. all_customers = ...

# 2. no_orders = ...

# 3. everything = ...
=== solution
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("OuterJoins").getOrCreate()
customers = spark.createDataFrame([("c1", "Ines"), ("c2", "Omar"), ("c3", "Pia")], ["customer_id", "name"])
orders = spark.createDataFrame([("o1", "c1"), ("o2", "c2"), ("o3", "c1"), ("o4", "c9")], ["order_id", "customer_id"])

# 1. all_customers = ...
all_customers = (customers.join(orders, "customer_id", "left")
                 .select("name", "order_id")
                 .orderBy("name", "order_id"))
all_customers.show()

# 2. no_orders = ...
no_orders = (customers.join(orders, "customer_id", "left")
             .filter(F.col("order_id").isNull())
             .select("name"))

# 3. everything = ...
everything = (customers.join(orders, "customer_id", "full_outer")
              .select("customer_id", "name", "order_id")
              .orderBy("customer_id", "order_id"))
=== tests
expr | all_customers keeps Pia with a null order | [tuple(r) for r in all_customers.collect()] == [("Ines", "o1"), ("Ines", "o3"), ("Omar", "o2"), ("Pia", None)]
expr | no_orders finds Pia | [r.name for r in no_orders.collect()] == ["Pia"]
expr | everything keeps rows from both sides | [tuple(r) for r in everything.collect()] == [("c1", "Ines", "o1"), ("c1", "Ines", "o3"), ("c2", "Omar", "o2"), ("c3", "Pia", None), ("c9", None, "o4")]
output | Shows all customers | +----+--------+\n|name|order_id|\n+----+--------+\n|Ines|      o1|\n|Ines|      o3|\n|Omar|      o2|\n| Pia|    null|\n+----+--------+
