---
title: Semi Joins, Anti Joins and Unions
kind: theory_practice
xp: 15
---
=== theory
Two join types act like **filters**: they return only the left DataFrame's columns, never adding anything from the right.

```python
customers.join(orders, "customer_id", "left_semi")   # customers who HAVE at least one order
customers.join(orders, "customer_id", "left_anti")   # customers who have NO orders
```

A semi join never duplicates a left row, even if it matches many right rows, which makes it the right tool for "keep rows that appear in that other list". An anti join is the clean way to find what's missing.

**Unions** stack DataFrames vertically:

```python
jan.union(feb)            # by POSITION: column 1 with column 1, ...
jan.unionByName(feb)      # by NAME: safe when columns are in a different order
jan.unionByName(mar, allowMissingColumns=True)   # missing columns become null
```

`union` doesn't check names, so stacking DataFrames whose columns are in a different order silently mixes up the data. Prefer `unionByName`. Neither removes duplicates; add `.distinct()` if you need SQL's `UNION` behavior.
=== task
1. `active`: customers that appear in `orders` (a `left_semi` join on `customer_id`), sorted by `customer_id`.
2. `inactive`: customers with no orders (a `left_anti` join), sorted by `customer_id`.
3. `all_orders`: stack `orders` and `new_orders` **by name** (their columns are in a different order), sorted by `order_id`. Show it.
=== hint
`orders.unionByName(new_orders)` lines up `order_id` with `order_id` even though it's the second column in `new_orders`.
=== starter
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("SemiAntiUnion").getOrCreate()
customers = spark.createDataFrame([("c1", "Ines"), ("c2", "Omar"), ("c3", "Pia"), ("c4", "Rui")], ["customer_id", "name"])
orders = spark.createDataFrame([("o1", "c1"), ("o2", "c2"), ("o3", "c1")], ["order_id", "customer_id"])
new_orders = spark.createDataFrame([("c4", "o5"), ("c2", "o4")], ["customer_id", "order_id"])

# 1. active = ...

# 2. inactive = ...

# 3. all_orders = ...
=== solution
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("SemiAntiUnion").getOrCreate()
customers = spark.createDataFrame([("c1", "Ines"), ("c2", "Omar"), ("c3", "Pia"), ("c4", "Rui")], ["customer_id", "name"])
orders = spark.createDataFrame([("o1", "c1"), ("o2", "c2"), ("o3", "c1")], ["order_id", "customer_id"])
new_orders = spark.createDataFrame([("c4", "o5"), ("c2", "o4")], ["customer_id", "order_id"])

# 1. active = ...
active = customers.join(orders, "customer_id", "left_semi").orderBy("customer_id")

# 2. inactive = ...
inactive = customers.join(orders, "customer_id", "left_anti").orderBy("customer_id")

# 3. all_orders = ...
all_orders = orders.unionByName(new_orders).orderBy("order_id")
all_orders.show()
=== tests
expr | active keeps only customer columns | active.columns == ["customer_id", "name"]
expr | active lists customers with orders once each | [r.name for r in active.collect()] == ["Ines", "Omar"]
expr | inactive lists customers without orders | [r.name for r in inactive.collect()] == ["Pia", "Rui"]
expr | all_orders lines up columns by name | [tuple(r) for r in all_orders.collect()] == [("o1", "c1"), ("o2", "c2"), ("o3", "c1"), ("o4", "c2"), ("o5", "c4")]
code | Uses unionByName | /unionByName\(/
output | Shows all orders | +--------+-----------+\n|order_id|customer_id|\n+--------+-----------+\n|      o1|         c1|\n|      o2|         c2|\n|      o3|         c1|\n|      o4|         c2|\n|      o5|         c4|\n+--------+-----------+
