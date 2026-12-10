---
title: Inner Joins
kind: theory_practice
xp: 15
---
=== theory
A **join** combines two DataFrames by matching rows on a key. The default join type is **inner**: only rows with a match on both sides survive.

```python
orders.join(customers, "customer_id")                 # join on a shared column name
orders.join(customers, ["customer_id", "country"])    # several shared columns
orders.join(customers, orders.cust == customers.id)   # an expression, when names differ
```

Joining **on a column name** (or a list of names) keeps a single copy of the key, placed first:

```
orders:    order_id, customer_id, amount
customers: customer_id, name
result:    customer_id, order_id, amount, name
```

Joining **on an expression** keeps both key columns. If they have the same name, refer to them through their DataFrame (`orders.customer_id`) because `F.col("customer_id")` would be ambiguous (`AMBIGUOUS_REFERENCE`). Dropping the extra copy is common: `.drop(customers.customer_id)`.

Join results have no guaranteed order, so sort before showing them. Joins usually shuffle both sides by key; when one side is small, Spark can **broadcast** it to every executor instead, which is much faster (`F.broadcast(small_df)` is a hint).
=== task
1. `enriched`: join `orders` with `customers` on `customer_id` (inner), select `order_id`, `name`, `amount`, sorted by `order_id`. Show it.
2. `with_products`: join `orders` with `products` using the expression `orders.sku == products.code`, then select `order_id` and `title`, sorted by `order_id`.
=== hint
Order `o4` has customer `c9`, which isn't in `customers`, so the inner join drops it.
=== starter
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("InnerJoin").getOrCreate()
orders = spark.createDataFrame(
    [("o1", "c1", "P-1", 30.0), ("o2", "c2", "P-2", 12.5), ("o3", "c1", "P-2", 12.5), ("o4", "c9", "P-1", 30.0)],
    ["order_id", "customer_id", "sku", "amount"],
)
customers = spark.createDataFrame([("c1", "Ines"), ("c2", "Omar"), ("c3", "Pia")], ["customer_id", "name"])
products = spark.createDataFrame([("P-1", "Notebook"), ("P-2", "Pencil")], ["code", "title"])

# 1. enriched = ...

# 2. with_products = ...
=== solution
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("InnerJoin").getOrCreate()
orders = spark.createDataFrame(
    [("o1", "c1", "P-1", 30.0), ("o2", "c2", "P-2", 12.5), ("o3", "c1", "P-2", 12.5), ("o4", "c9", "P-1", 30.0)],
    ["order_id", "customer_id", "sku", "amount"],
)
customers = spark.createDataFrame([("c1", "Ines"), ("c2", "Omar"), ("c3", "Pia")], ["customer_id", "name"])
products = spark.createDataFrame([("P-1", "Notebook"), ("P-2", "Pencil")], ["code", "title"])

# 1. enriched = ...
enriched = (orders.join(customers, "customer_id")
            .select("order_id", "name", "amount")
            .orderBy("order_id"))
enriched.show()

# 2. with_products = ...
with_products = (orders.join(products, orders.sku == products.code)
                 .select("order_id", "title")
                 .orderBy("order_id"))
=== tests
expr | enriched has order_id, name, amount | enriched.columns == ["order_id", "name", "amount"]
expr | enriched keeps only matched orders | [tuple(r) for r in enriched.collect()] == [("o1", "Ines", 30.0), ("o2", "Omar", 12.5), ("o3", "Ines", 12.5)]
expr | with_products matches sku to code | [tuple(r) for r in with_products.collect()] == [("o1", "Notebook"), ("o2", "Pencil"), ("o3", "Pencil"), ("o4", "Notebook")]
code | Joins with an expression | /orders\.sku\s*==\s*products\.code/
output | Shows the enriched orders | +--------+----+------+\n|order_id|name|amount|\n+--------+----+------+\n|      o1|Ines|  30.0|\n|      o2|Omar|  12.5|\n|      o3|Ines|  12.5|\n+--------+----+------+
