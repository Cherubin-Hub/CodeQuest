---
title: Window Functions: Ranking
kind: theory_practice
xp: 15
---
=== theory
`groupBy` collapses each group into one row. A **window function** instead computes a value *for every row* while looking at the other rows of its group (its **window**). Define the window with `Window`:

```python
from pyspark.sql.window import Window
from pyspark.sql import functions as F

w = Window.partitionBy("dept").orderBy(F.desc("salary"))

staff.withColumn("rank_in_dept", F.rank().over(w))
```

- `partitionBy(...)` splits rows into independent groups (like `groupBy`, but rows are kept).
- `orderBy(...)` sorts rows inside each partition.
- `.over(w)` applies a function to that window.

Ranking functions differ only in how they treat **ties** (two salaries of 70 in the same dept):

| Salaries | `row_number()` | `rank()` | `dense_rank()` |
|---|---|---|---|
| 90 | 1 | 1 | 1 |
| 70 | 2 | 2 | 2 |
| 70 | 3 | 2 | 2 |
| 60 | 4 | 4 | 3 |

"Top N per group" is the classic use: rank inside each partition, then `filter(F.col("rank") <= N)`. Window results come back in no particular order, so sort before showing.
=== task
1. Define `w`: partition `staff` by `dept`, order by `salary` descending.
2. `ranked`: add `rn` (`row_number`), `rnk` (`rank`) and `dense` (`dense_rank`) over `w`, sorted by `dept` then `rn`. Show it.
3. `top_earner`: the employee with `rn == 1` in each department, selecting `dept` and `name`, sorted by `dept`.
=== hint
`ranked.filter(F.col("rn") == 1).select("dept", "name").orderBy("dept")`
=== starter
from pyspark.sql import SparkSession
from pyspark.sql import functions as F
from pyspark.sql.window import Window

spark = SparkSession.builder.appName("Ranking").getOrCreate()
staff = spark.createDataFrame(
    [("Ana", "Eng", 90), ("Ben", "Eng", 70), ("Cleo", "Eng", 70), ("Dev", "Eng", 60), ("Eli", "Ops", 55), ("Fay", "Ops", 65)],
    ["name", "dept", "salary"],
)

# 1. w = ...

# 2. ranked = ...

# 3. top_earner = ...
=== solution
from pyspark.sql import SparkSession
from pyspark.sql import functions as F
from pyspark.sql.window import Window

spark = SparkSession.builder.appName("Ranking").getOrCreate()
staff = spark.createDataFrame(
    [("Ana", "Eng", 90), ("Ben", "Eng", 70), ("Cleo", "Eng", 70), ("Dev", "Eng", 60), ("Eli", "Ops", 55), ("Fay", "Ops", 65)],
    ["name", "dept", "salary"],
)

# 1. w = ...
w = Window.partitionBy("dept").orderBy(F.desc("salary"))

# 2. ranked = ...
ranked = (staff
          .withColumn("rn", F.row_number().over(w))
          .withColumn("rnk", F.rank().over(w))
          .withColumn("dense", F.dense_rank().over(w))
          .orderBy("dept", "rn"))
ranked.show()

# 3. top_earner = ...
top_earner = ranked.filter(F.col("rn") == 1).select("dept", "name").orderBy("dept")
=== tests
expr | ranked has the ranking columns | ranked.columns == ["name", "dept", "salary", "rn", "rnk", "dense"]
expr | ranks handle ties correctly | [(r.salary, r.rn, r.rnk, r.dense) for r in ranked.collect()] == [(90, 1, 1, 1), (70, 2, 2, 2), (70, 3, 2, 2), (60, 4, 4, 3), (65, 1, 1, 1), (55, 2, 2, 2)]
expr | top_earner picks one person per dept | [tuple(r) for r in top_earner.collect()] == [("Eng", "Ana"), ("Ops", "Fay")]
code | Uses Window.partitionBy | /Window\.partitionBy\(/
includes | Shows the Ops ranks | | Fay| Ops|    65|  1|  1|    1|\n| Eli| Ops|    55|  2|  2|    2|
