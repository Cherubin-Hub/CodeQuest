---
title: Sorting, Limiting and Distinct
kind: theory_practice
xp: 15
---
=== theory
A DataFrame spread across partitions has **no guaranteed row order**. When order matters, sort explicitly with `orderBy` (or its alias `sort`):

```python
df.orderBy("price")                          # ascending
df.orderBy(F.col("price").desc())            # descending
df.orderBy(F.desc("price"))                  # same thing
df.orderBy(F.col("dept").asc(), F.col("salary").desc())   # dept A-Z, then highest salary first
df.orderBy("dept", "salary", ascending=[True, False])     # same, with a list of flags
```

Nulls come **first** in ascending order and **last** in descending order; use `asc_nulls_last()` / `desc_nulls_first()` to change that.

`limit(n)` keeps the first `n` rows, so "top 3 by price" is `orderBy(F.desc("price")).limit(3)`. Unlike `take(n)`, `limit` is a transformation and returns a DataFrame.

Removing duplicates:

```python
df.distinct()                    # rows that are identical in every column
df.dropDuplicates(["email"])     # keep one row per email
```

Sorting a huge dataset requires a shuffle, so sort as late as possible, ideally after filtering and aggregating.
=== task
1. `top3`: the 3 most expensive `products` (highest `price` first). Show it.
2. `by_cat`: all products sorted by `category` ascending, then `price` descending.
3. `categories`: the distinct values of `category`, sorted ascending (select the column, then `distinct`, then sort).
=== hint
`products.select("category").distinct().orderBy("category")`
=== starter
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("Sorting").getOrCreate()
products = spark.createDataFrame(
    [("Kettle", "Kitchen", 39.0), ("Blender", "Kitchen", 89.0), ("Lamp", "Home", 25.0),
     ("Sofa", "Home", 640.0), ("Headphones", "Audio", 120.0), ("Speaker", "Audio", 79.0)],
    ["name", "category", "price"],
)

# 1. top3 = ...

# 2. by_cat = ...

# 3. categories = ...
=== solution
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("Sorting").getOrCreate()
products = spark.createDataFrame(
    [("Kettle", "Kitchen", 39.0), ("Blender", "Kitchen", 89.0), ("Lamp", "Home", 25.0),
     ("Sofa", "Home", 640.0), ("Headphones", "Audio", 120.0), ("Speaker", "Audio", 79.0)],
    ["name", "category", "price"],
)

# 1. top3 = ...
top3 = products.orderBy(F.desc("price")).limit(3)
top3.show()

# 2. by_cat = ...
by_cat = products.orderBy(F.col("category").asc(), F.col("price").desc())

# 3. categories = ...
categories = products.select("category").distinct().orderBy("category")
=== tests
expr | top3 has the 3 priciest products | [r.name for r in top3.collect()] == ["Sofa", "Headphones", "Blender"]
expr | by_cat sorts category then price desc | [r.name for r in by_cat.collect()] == ["Headphones", "Speaker", "Sofa", "Lamp", "Blender", "Kettle"]
expr | categories lists each category once | [r.category for r in categories.collect()] == ["Audio", "Home", "Kitchen"]
output | Shows the top 3 | +----------+--------+-----+\n|      name|category|price|\n+----------+--------+-----+\n|      Sofa|    Home|640.0|\n|Headphones|   Audio|120.0|\n|   Blender| Kitchen| 89.0|\n+----------+--------+-----+
