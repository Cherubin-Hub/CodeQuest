---
title: Final Challenge: Top Sellers per Region
kind: mastery
xp: 25
gems: 5
---
=== theory
Leaderboards combine aggregation and windows: first **aggregate** to the level you want to rank (one row per region and seller), then **rank** inside each partition, then **filter** the top rows. Adding a whole-partition window lets you show each seller's share of the region:

```python
w_rank = Window.partitionBy("region").orderBy(F.desc("revenue"))
w_all = Window.partitionBy("region")

(totals
   .withColumn("rank", F.dense_rank().over(w_rank))
   .withColumn("share", F.round(F.col("revenue") / F.sum("revenue").over(w_all) * 100, 1)))
```

`dense_rank` keeps tied sellers together, so "top 2" may return more than two rows when there's a tie, which is usually what a business wants.
=== task
From `deals`:
1. `totals`: per `region` and `seller`, `revenue` = sum of `amount` and `deals` = row count.
2. `ranked`: add `rank` (`dense_rank` by `revenue` descending within each `region`) and `share` (the seller's revenue as a percent of the region total, rounded to 1 decimal).
3. `leaders`: rows with `rank <= 2`, selecting `region`, `seller`, `revenue`, `deals`, `rank`, `share`, sorted by `region`, then `rank`, then `seller`. Show it.
=== hint
In the East region two sellers tie for second place, so East has three leaders.
=== starter
from pyspark.sql import SparkSession
from pyspark.sql import functions as F
from pyspark.sql.window import Window

spark = SparkSession.builder.appName("TopSellers").getOrCreate()
deals = spark.createDataFrame(
    [("East", "Ava", 500), ("East", "Ben", 300), ("East", "Cal", 200), ("East", "Ava", 200),
     ("East", "Dot", 300), ("West", "Eve", 900), ("West", "Fin", 100), ("West", "Gus", 400), ("West", "Fin", 200)],
    ["region", "seller", "amount"],
)

# 1. totals = ...

# 2. ranked = ...

# 3. leaders = ...
=== solution
from pyspark.sql import SparkSession
from pyspark.sql import functions as F
from pyspark.sql.window import Window

spark = SparkSession.builder.appName("TopSellers").getOrCreate()
deals = spark.createDataFrame(
    [("East", "Ava", 500), ("East", "Ben", 300), ("East", "Cal", 200), ("East", "Ava", 200),
     ("East", "Dot", 300), ("West", "Eve", 900), ("West", "Fin", 100), ("West", "Gus", 400), ("West", "Fin", 200)],
    ["region", "seller", "amount"],
)

# 1. totals = ...
totals = deals.groupBy("region", "seller").agg(F.sum("amount").alias("revenue"), F.count("*").alias("deals"))

# 2. ranked = ...
w_rank = Window.partitionBy("region").orderBy(F.desc("revenue"))
w_all = Window.partitionBy("region")
ranked = (totals
          .withColumn("rank", F.dense_rank().over(w_rank))
          .withColumn("share", F.round(F.col("revenue") / F.sum("revenue").over(w_all) * 100, 1)))

# 3. leaders = ...
leaders = (ranked.filter(F.col("rank") <= 2)
           .select("region", "seller", "revenue", "deals", "rank", "share")
           .orderBy("region", "rank", "seller"))
leaders.show()
=== tests
expr | totals has one row per region and seller | totals.count() == 7
expr | leaders keeps ties together | [tuple(r) for r in leaders.collect()] == [("East", "Ava", 700, 2, 1, 46.7), ("East", "Ben", 300, 1, 2, 20.0), ("East", "Dot", 300, 1, 2, 20.0), ("West", "Eve", 900, 1, 1, 56.3), ("West", "Gus", 400, 1, 2, 25.0)]
code | Uses dense_rank over a window | /dense_rank\(\)\s*\.over\(/
output | Shows the leaders | +------+------+-------+-----+----+-----+\n|region|seller|revenue|deals|rank|share|\n+------+------+-------+-----+----+-----+\n|  East|   Ava|    700|    2|   1| 46.7|\n|  East|   Ben|    300|    1|   2| 20.0|\n|  East|   Dot|    300|    1|   2| 20.0|\n|  West|   Eve|    900|    1|   1| 56.3|\n|  West|   Gus|    400|    1|   2| 25.0|\n+------+------+-------+-----+----+-----+
