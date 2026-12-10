---
title: Conditional Columns with when/otherwise
kind: theory_practice
xp: 15
---
=== theory
`F.when(condition, value)` is Spark's if/else, the same as SQL's `CASE WHEN`. Chain more `.when(...)` calls for extra branches and finish with `.otherwise(default)`:

```python
from pyspark.sql import functions as F

df.withColumn(
    "size",
    F.when(F.col("weight_kg") >= 20, "large")
     .when(F.col("weight_kg") >= 5, "medium")
     .otherwise("small"),
)
```

- Branches are checked **in order**; the first true condition wins, so put the strictest test first.
- Without `.otherwise(...)`, rows that match no branch get `null`.
- Values can be constants or Columns: `F.when(F.col("vip"), F.col("price") * 0.8).otherwise(F.col("price"))`.
- Conditions can use everything from filtering: `&`, `|`, `~`, `isin`, `isNull`...

A `null` in a condition counts as "not true", so a row with a missing value falls through to the next branch.
=== task
Add two columns to `parcels` and store the result in `labeled`:
1. `size`: `"large"` when `weight_kg >= 20`, `"medium"` when `weight_kg >= 5`, otherwise `"small"`.
2. `shipping`: `0.0` when `country` is `"NL"` or `"BE"`; otherwise `weight_kg * 1.5`.

Show `labeled`.
=== hint
`F.when(F.col("country").isin("NL", "BE"), 0.0).otherwise(F.col("weight_kg") * 1.5)`
=== starter
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("WhenOtherwise").getOrCreate()
parcels = spark.createDataFrame(
    [("p1", 2.0, "NL"), ("p2", 7.5, "DE"), ("p3", 25.0, "BE"), ("p4", 4.0, "FR")],
    ["parcel", "weight_kg", "country"],
)

# labeled = ...
=== solution
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("WhenOtherwise").getOrCreate()
parcels = spark.createDataFrame(
    [("p1", 2.0, "NL"), ("p2", 7.5, "DE"), ("p3", 25.0, "BE"), ("p4", 4.0, "FR")],
    ["parcel", "weight_kg", "country"],
)

labeled = (parcels
           .withColumn("size",
                       F.when(F.col("weight_kg") >= 20, "large")
                        .when(F.col("weight_kg") >= 5, "medium")
                        .otherwise("small"))
           .withColumn("shipping",
                       F.when(F.col("country").isin("NL", "BE"), 0.0)
                        .otherwise(F.col("weight_kg") * 1.5)))
labeled.show()
=== tests
expr | size labels every parcel | [r.size for r in labeled.collect()] == ["small", "medium", "large", "small"]
expr | shipping is free for NL and BE | [r.shipping for r in labeled.collect()] == [0.0, 11.25, 0.0, 6.0]
code | Uses F.when | /when\(/
code | Uses otherwise | /\.otherwise\(/
output | Shows the labeled parcels | +------+---------+-------+------+--------+\n|parcel|weight_kg|country|  size|shipping|\n+------+---------+-------+------+--------+\n|    p1|      2.0|     NL| small|     0.0|\n|    p2|      7.5|     DE|medium|   11.25|\n|    p3|     25.0|     BE| large|     0.0|\n|    p4|      4.0|     FR| small|     6.0|\n+------+---------+-------+------+--------+
