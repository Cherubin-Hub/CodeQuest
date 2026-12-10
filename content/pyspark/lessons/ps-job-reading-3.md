---
title: Reading a Job: A Pipeline of Functions
kind: theory_practice
xp: 15
---
=== theory
Production PySpark jobs are usually split into small functions that each take a DataFrame and return a new one. `df.transform(func)` calls `func(df)`, so the steps chain neatly and each one can be tested on its own:

```python
def clean(df):
    return df.filter(F.col("amount") > 0)

def add_tax(df):
    return df.withColumn("gross", F.round(F.col("amount") * 1.21, 2))

result = raw.transform(clean).transform(add_tax)
```

When you join such a codebase:
- read each function's **input and output columns**; the next function relies on them,
- look at the constants at the top (paths, thresholds, rates),
- notice which steps are actions (`count`, `show`, `write`); everything else is only building the plan.

Steps that read from a file are created for you here: `shipments.csv` is in the working folder.
=== task
Read the pipeline. `load`, `clean` and `enrich` are finished. Write `summarize(df)` so that it returns, per `carrier`:
- `shipments`: number of rows,
- `late`: number of rows where `is_late` is true (hint: sum a 1/0 `when` expression),
- `late_pct`: `late / shipments * 100` rounded to 1 decimal,

sorted by `late_pct` descending, then `carrier`. Then run the full pipeline into `report` (`load(...)` followed by `.transform(clean).transform(enrich).transform(summarize)`) and show it.
=== hint
`F.sum(F.when(F.col("is_late"), 1).otherwise(0)).alias("late")` inside `agg`, then a `withColumn` for `late_pct`.
=== setup
open("shipments.csv", "w").write("id,carrier,promised_days,actual_days\n1,FastCo,2,2\n2,FastCo,2,4\n3,SlowShip,5,5\n4,FastCo,3,2\n5,SlowShip,5,9\n6,SlowShip,4,6\n7,ZipZap,1,1\n8,FastCo,,3\n")
=== starter
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("ShipmentPipeline").getOrCreate()

SOURCE = "shipments.csv"


def load(path):
    return spark.read.csv(path, header=True, inferSchema=True)


def clean(df):
    # rows without a promise can't be judged
    return df.na.drop(subset=["promised_days", "actual_days"])


def enrich(df):
    return df.withColumn("is_late", F.col("actual_days") > F.col("promised_days"))


def summarize(df):
    # TODO: shipments, late, late_pct per carrier, sorted by late_pct desc, then carrier
    return df


report = load(SOURCE)
=== solution
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("ShipmentPipeline").getOrCreate()

SOURCE = "shipments.csv"


def load(path):
    return spark.read.csv(path, header=True, inferSchema=True)


def clean(df):
    # rows without a promise can't be judged
    return df.na.drop(subset=["promised_days", "actual_days"])


def enrich(df):
    return df.withColumn("is_late", F.col("actual_days") > F.col("promised_days"))


def summarize(df):
    return (df.groupBy("carrier")
            .agg(F.count("*").alias("shipments"),
                 F.sum(F.when(F.col("is_late"), 1).otherwise(0)).alias("late"))
            .withColumn("late_pct", F.round(F.col("late") / F.col("shipments") * 100, 1))
            .orderBy(F.desc("late_pct"), "carrier"))


report = load(SOURCE).transform(clean).transform(enrich).transform(summarize)
report.show()
=== tests
code | Uses transform to chain the steps | /\.transform\(\s*clean\s*\)\s*\.transform\(\s*enrich\s*\)\s*\.transform\(\s*summarize\s*\)/
expr | report has carrier, shipments, late, late_pct | report.columns == ["carrier", "shipments", "late", "late_pct"]
expr | summarize works on any enriched DataFrame | [tuple(r) for r in summarize(enrich(clean(load(SOURCE)))).collect()] == [("SlowShip", 3, 2, 66.7), ("FastCo", 3, 1, 33.3), ("ZipZap", 1, 0, 0.0)]
output | Shows the report | +--------+---------+----+--------+\n| carrier|shipments|late|late_pct|\n+--------+---------+----+--------+\n|SlowShip|        3|   2|    66.7|\n|  FastCo|        3|   1|    33.3|\n|  ZipZap|        1|   0|     0.0|\n+--------+---------+----+--------+
