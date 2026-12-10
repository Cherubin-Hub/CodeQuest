---
title: Column Arithmetic and Casting
kind: theory_practice
xp: 15
---
=== theory
Columns support arithmetic, so you can compute new values for every row at once:

```python
from pyspark.sql import functions as F

orders.select(
    "item",
    (F.col("qty") * F.col("unit_price")).alias("total"),
    (F.col("unit_price") * 1.2).alias("with_tax"),
)
```

Things to know:
- `+ - * %` keep integers as integers; `/` **always** returns a `double` (`7 / 2` is `3.5`).
- `F.lit(value)` turns a Python constant into a Column, e.g. `F.lit("EUR").alias("currency")`.
- Any arithmetic with `null` gives `null`.
- `F.round(col, 2)` rounds to 2 decimals using "half up" (`2.675` becomes `2.68`).
- Without `alias`, Spark names a computed column after its expression, such as `(qty * unit_price)`.

**Casting** converts a column to another type with `cast`:

```python
F.col("qty_text").cast("int")        # "12" -> 12, "abc" -> null
F.col("price").cast("string")
F.col("price").cast("int")           # 9.99 -> 9 (truncates)
```

You can pass a type name (`"int"`, `"double"`, `"string"`, `"date"`) or a type object like `IntegerType()`. Text that can't be converted becomes `null` instead of failing.
=== task
`orders` stores `qty` as **text**.
1. Create `typed`: select `item`, `qty` cast to `"int"` (keep the name `qty` with `alias`), and `unit_price`.
2. Create `priced` from `typed`: select `item`, `qty`, the line total `qty * unit_price` aliased as `total`, and the total with 8% tax rounded to 2 decimals aliased as `total_with_tax`. Show it.
=== hint
`F.round(F.col("qty") * F.col("unit_price") * 1.08, 2).alias("total_with_tax")`
=== starter
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("Expressions").getOrCreate()
orders = spark.createDataFrame(
    [("Mug", "4", 6.5), ("Poster", "2", 12.25), ("Sticker", "10", 0.99)],
    ["item", "qty", "unit_price"],
)

# 1. typed = ...

# 2. priced = ...
=== solution
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("Expressions").getOrCreate()
orders = spark.createDataFrame(
    [("Mug", "4", 6.5), ("Poster", "2", 12.25), ("Sticker", "10", 0.99)],
    ["item", "qty", "unit_price"],
)

# 1. typed = ...
typed = orders.select("item", F.col("qty").cast("int").alias("qty"), "unit_price")

# 2. priced = ...
priced = typed.select(
    "item",
    "qty",
    (F.col("qty") * F.col("unit_price")).alias("total"),
    F.round(F.col("qty") * F.col("unit_price") * 1.08, 2).alias("total_with_tax"),
)
priced.show()
=== tests
expr | typed.qty is an int column | dict(typed.dtypes) == {"item": "string", "qty": "int", "unit_price": "double"}
expr | priced has the four columns | priced.columns == ["item", "qty", "total", "total_with_tax"]
expr | totals are qty * unit_price | [r.total for r in priced.collect()] == [26.0, 24.5, 9.9]
expr | total_with_tax is rounded to 2 decimals | [r.total_with_tax for r in priced.collect()] == [28.08, 26.46, 10.69]
output | Shows the priced orders | +-------+---+-----+--------------+\n|   item|qty|total|total_with_tax|\n+-------+---+-----+--------------+\n|    Mug|  4| 26.0|         28.08|\n| Poster|  2| 24.5|         26.46|\n|Sticker| 10|  9.9|         10.69|\n+-------+---+-----+--------------+
