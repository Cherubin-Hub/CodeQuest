---
title: Mastery: Product Catalog Search
kind: mastery
xp: 25
gems: 5
---
=== theory
String columns have matching methods that turn into fast filters:

```python
F.col("name").contains("Pro")        # substring anywhere
F.col("sku").startswith("EL-")       # prefix
F.col("file").endswith(".csv")       # suffix
F.col("name").like("Air%")           # SQL LIKE: % = any characters, _ = one character
```

All of them are case-sensitive. Combine them with `&`, `|`, `~` and the comparisons from earlier lessons, then `select` the columns you need:

```python
(products
    .filter(F.col("sku").startswith("EL-") & (F.col("price") < 500))
    .select("sku", "name"))
```

This lesson puts selecting and filtering together.
=== task
Using `catalog`:
1. `electronics`: rows whose `sku` starts with `"EL-"`.
2. `pro_models`: rows whose `name` **contains** `"Pro"` and whose `price` is at least `1000`, selecting only `name` and `price`.
3. `cheap_accessories`: rows whose `name` matches the LIKE pattern `"%Cable%"` **or** whose `sku` ends with `"-ACC"`, and whose `price` is below `30`. Select `sku` and `name`, then show it.
=== hint
For 3, group the "or" part in parentheses: `(cond_a | cond_b) & (F.col("price") < 30)`.
=== starter
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("CatalogSearch").getOrCreate()
catalog = spark.createDataFrame(
    [("EL-100", "Laptop Pro 14", 1899.0), ("EL-101", "Laptop Air", 999.0), ("EL-205", "Phone Pro", 1099.0),
     ("HM-310", "Desk Lamp", 45.0), ("EL-900", "USB-C Cable", 12.5), ("HM-020-ACC", "Lamp Bulb", 6.0),
     ("EL-777-ACC", "Pro Stylus", 99.0)],
    ["sku", "name", "price"],
)

# 1. electronics = ...

# 2. pro_models = ...

# 3. cheap_accessories = ...
=== solution
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("CatalogSearch").getOrCreate()
catalog = spark.createDataFrame(
    [("EL-100", "Laptop Pro 14", 1899.0), ("EL-101", "Laptop Air", 999.0), ("EL-205", "Phone Pro", 1099.0),
     ("HM-310", "Desk Lamp", 45.0), ("EL-900", "USB-C Cable", 12.5), ("HM-020-ACC", "Lamp Bulb", 6.0),
     ("EL-777-ACC", "Pro Stylus", 99.0)],
    ["sku", "name", "price"],
)

# 1. electronics = ...
electronics = catalog.filter(F.col("sku").startswith("EL-"))

# 2. pro_models = ...
pro_models = (catalog
              .filter(F.col("name").contains("Pro") & (F.col("price") >= 1000))
              .select("name", "price"))

# 3. cheap_accessories = ...
cheap_accessories = (catalog
                     .filter((F.col("name").like("%Cable%") | F.col("sku").endswith("-ACC")) & (F.col("price") < 30))
                     .select("sku", "name"))
cheap_accessories.show()
=== tests
expr | electronics has the 5 EL- products | [r.sku for r in electronics.collect()] == ["EL-100", "EL-101", "EL-205", "EL-900", "EL-777-ACC"]
expr | pro_models has name and price only | pro_models.columns == ["name", "price"]
expr | pro_models keeps Pro items costing 1000+ | [tuple(r) for r in pro_models.collect()] == [("Laptop Pro 14", 1899.0), ("Phone Pro", 1099.0)]
expr | cheap_accessories finds the cable and the bulb | [tuple(r) for r in cheap_accessories.collect()] == [("EL-900", "USB-C Cable"), ("HM-020-ACC", "Lamp Bulb")]
code | Uses like | /\.like\(/
includes | Shows the accessories | |    EL-900|USB-C Cable|\n|HM-020-ACC|  Lamp Bulb|
