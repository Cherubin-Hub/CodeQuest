---
title: Combining Conditions
kind: theory_practice
xp: 15
---
=== theory
Python's `and`, `or` and `not` do **not** work on Columns. Use the operators instead, and wrap each comparison in parentheses (because `&` and `|` bind tighter than `>` or `==`):

| Meaning | Operator | Example |
|---|---|---|
| and | `&` | `(F.col("age") > 30) & (F.col("dept") == "Eng")` |
| or | `\|` | `(F.col("dept") == "Eng") \| (F.col("dept") == "Ops")` |
| not | `~` | `~(F.col("dept") == "Sales")` |

If you forget and write `cond1 and cond2`, Spark raises `CANNOT_CONVERT_COLUMN_INTO_BOOL`.

Handy Column methods that read better than long chains:

```python
F.col("dept").isin("Eng", "Ops")          # value is one of these
F.col("salary").between(5000, 8000)        # inclusive on both ends
F.col("manager").isNull()                  # value is missing
F.col("manager").isNotNull()
```

Calling `filter` twice is the same as combining with `&`; Spark merges the conditions in its plan anyway.
=== task
1. `eng_or_ops`: employees in `"Eng"` **or** `"Ops"` using `isin`.
2. `mid_range`: employees whose `salary` is between `5000` and `8000` (inclusive) **and** who have a manager (`manager` is not null).
3. `not_sales`: employees **not** in `"Sales"`, using `~`.
=== hint
`staff.filter(F.col("salary").between(5000, 8000) & F.col("manager").isNotNull())`
=== starter
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("Conditions").getOrCreate()
staff = spark.createDataFrame(
    [("Alice", "Eng", 8200, None), ("Bilal", "Sales", 5100, "Alice"), ("Chloe", "Eng", 7600, "Alice"),
     ("Dario", "Sales", 7300, "Bilal"), ("Eun", "Ops", 4900, "Alice"), ("Femi", "Ops", 6100, None)],
    ["name", "dept", "salary", "manager"],
)

# 1. eng_or_ops = ...

# 2. mid_range = ...

# 3. not_sales = ...
=== solution
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("Conditions").getOrCreate()
staff = spark.createDataFrame(
    [("Alice", "Eng", 8200, None), ("Bilal", "Sales", 5100, "Alice"), ("Chloe", "Eng", 7600, "Alice"),
     ("Dario", "Sales", 7300, "Bilal"), ("Eun", "Ops", 4900, "Alice"), ("Femi", "Ops", 6100, None)],
    ["name", "dept", "salary", "manager"],
)

# 1. eng_or_ops = ...
eng_or_ops = staff.filter(F.col("dept").isin("Eng", "Ops"))

# 2. mid_range = ...
mid_range = staff.filter(F.col("salary").between(5000, 8000) & F.col("manager").isNotNull())

# 3. not_sales = ...
not_sales = staff.filter(~(F.col("dept") == "Sales"))
=== tests
expr | eng_or_ops keeps Eng and Ops | [r.name for r in eng_or_ops.collect()] == ["Alice", "Chloe", "Eun", "Femi"]
expr | mid_range keeps 5000-8000 with a manager | [r.name for r in mid_range.collect()] == ["Bilal", "Chloe", "Dario"]
expr | not_sales drops the Sales rows | [r.name for r in not_sales.collect()] == ["Alice", "Chloe", "Eun", "Femi"]
code | Uses isin | /\.isin\(/
code | Uses ~ to negate | /~/
