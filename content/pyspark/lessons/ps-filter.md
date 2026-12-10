---
title: Filtering Rows
kind: theory_practice
xp: 10
---
=== theory
`filter` keeps the rows where a condition is true. `where` is an exact alias, so use whichever reads better.

Write the condition as a **Column expression**:

```python
from pyspark.sql import functions as F

df.filter(F.col("salary") > 6000)
df.filter(df.dept == "Eng")          # note: == on a Column builds a condition
df.where(F.col("dept") != "Sales")
```

or as a **SQL string**:

```python
df.filter("salary > 6000")
df.where("dept = 'Eng'")             # SQL uses a single = and single quotes
```

Comparing a Column with `==`, `!=`, `<`, `<=`, `>`, `>=` does not return `True`/`False`; it returns a new boolean **Column** that Spark evaluates row by row:

```python
print(F.col("salary") > 6000)   # Column<'(salary > 6000)'>
```

Rows where the condition is `null` (for example, comparing a missing value) are dropped, just like in SQL. Filtering never changes the columns, only which rows remain.
=== task
1. Create `high_earners`: the rows of `staff` with `salary` greater than `7000`, using a Column expression. Show it.
2. Create `sales_team`: the rows where `dept` is `"Sales"`, using a **SQL string** with `where`.
=== hint
SQL strings need quotes around text values: `staff.where("dept = 'Sales'")`.
=== starter
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("Filter").getOrCreate()
staff = spark.createDataFrame(
    [("Alice", "Eng", 8200), ("Bilal", "Sales", 5100), ("Chloe", "Eng", 7600), ("Dario", "Sales", 7300), ("Eun", "Ops", 4900)],
    ["name", "dept", "salary"],
)

# 1. high_earners = ...

# 2. sales_team = ...
=== solution
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("Filter").getOrCreate()
staff = spark.createDataFrame(
    [("Alice", "Eng", 8200), ("Bilal", "Sales", 5100), ("Chloe", "Eng", 7600), ("Dario", "Sales", 7300), ("Eun", "Ops", 4900)],
    ["name", "dept", "salary"],
)

# 1. high_earners = ...
high_earners = staff.filter(F.col("salary") > 7000)
high_earners.show()

# 2. sales_team = ...
sales_team = staff.where("dept = 'Sales'")
=== tests
expr | high_earners keeps salaries over 7000 | [r.name for r in high_earners.collect()] == ["Alice", "Chloe", "Dario"]
expr | sales_team keeps the Sales rows | [r.name for r in sales_team.collect()] == ["Bilal", "Dario"]
code | Uses a SQL string with where | /\.where\(\s*["']/
output | Shows the high earners | +-----+-----+------+\n| name| dept|salary|\n+-----+-----+------+\n|Alice|  Eng|  8200|\n|Chloe|  Eng|  7600|\n|Dario|Sales|  7300|\n+-----+-----+------+
