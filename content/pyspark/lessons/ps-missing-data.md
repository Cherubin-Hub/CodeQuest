---
title: Handling Missing Data
kind: theory_practice
xp: 15
---
=== theory
Missing values are `null` in Spark (`None` in Python). They come from incomplete sources and from outer joins. Rules to remember:
- Comparisons with null give null, so `F.col("x") == None` never matches. Use `isNull()` / `isNotNull()`.
- Arithmetic with null gives null; aggregates like `sum` and `avg` **skip** nulls; `count("col")` counts only non-null values.

The `na` helpers (also available as `fillna` / `dropna`) fix nulls in bulk:

```python
df.na.drop()                          # drop rows with ANY null
df.na.drop(how="all")                 # drop rows where ALL values are null
df.na.drop(subset=["email"])          # only look at some columns
df.na.drop(thresh=2)                  # keep rows with at least 2 non-null values

df.na.fill(0)                         # nulls in numeric columns -> 0
df.na.fill("unknown")                 # nulls in string columns -> "unknown"
df.na.fill({"city": "n/a", "score": 0.0})   # per column
```

`fill` only touches columns whose type matches the value: `fill(0)` leaves string columns alone, and `fill("x")` leaves numbers alone.

For a value computed from other columns, use `F.coalesce(a, b, ...)`, which returns the first non-null argument:

```python
df.withColumn("contact", F.coalesce(F.col("mobile"), F.col("landline"), F.lit("none")))
```
=== task
`readings` has gaps.
1. `null_temps`: the number of rows whose `temp` is null (an `int`).
2. `complete`: rows that have **no** nulls at all.
3. `has_temp`: rows where `temp` is not null (use `na.drop` with `subset`).
4. `filled`: fill `temp` with `0.0` and `station` with `"unknown"` (one `na.fill` call with a dict), then add `label` = `F.coalesce(F.col("note"), F.lit("-"))`. Sort by `ts` and show it.
=== hint
`readings.filter(F.col("temp").isNull()).count()` counts the missing temperatures.
=== starter
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("MissingData").getOrCreate()
readings = spark.createDataFrame(
    [(1, "north", 21.5, None), (2, None, 19.0, "manual"), (3, "south", None, None), (4, "north", None, "offline"), (5, "south", 23.0, "ok")],
    "ts INT, station STRING, temp DOUBLE, note STRING",
)

# 1. null_temps = ...

# 2. complete = ...

# 3. has_temp = ...

# 4. filled = ...
=== solution
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("MissingData").getOrCreate()
readings = spark.createDataFrame(
    [(1, "north", 21.5, None), (2, None, 19.0, "manual"), (3, "south", None, None), (4, "north", None, "offline"), (5, "south", 23.0, "ok")],
    "ts INT, station STRING, temp DOUBLE, note STRING",
)

# 1. null_temps = ...
null_temps = readings.filter(F.col("temp").isNull()).count()

# 2. complete = ...
complete = readings.na.drop()

# 3. has_temp = ...
has_temp = readings.na.drop(subset=["temp"])

# 4. filled = ...
filled = (readings
          .na.fill({"temp": 0.0, "station": "unknown"})
          .withColumn("label", F.coalesce(F.col("note"), F.lit("-")))
          .orderBy("ts"))
filled.show()
=== tests
expr | null_temps is 2 | null_temps == 2
expr | complete keeps only full rows | [r.ts for r in complete.collect()] == [5]
expr | has_temp drops rows without temp | [r.ts for r in has_temp.collect()] == [1, 2, 5]
expr | filled fills temp and station | [(r.station, r.temp) for r in filled.collect()] == [("north", 21.5), ("unknown", 19.0), ("south", 0.0), ("north", 0.0), ("south", 23.0)]
expr | label falls back to - | [r.label for r in filled.collect()] == ["-", "manual", "-", "offline", "ok"]
output | Shows the filled readings | +---+-------+----+-------+-------+\n| ts|station|temp|   note|  label|\n+---+-------+----+-------+-------+\n|  1|  north|21.5|   null|      -|\n|  2|unknown|19.0| manual| manual|\n|  3|  south| 0.0|   null|      -|\n|  4|  north| 0.0|offline|offline|\n|  5|  south|23.0|     ok|     ok|\n+---+-------+----+-------+-------+
