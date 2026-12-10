---
title: Selecting Columns
kind: theory_practice
xp: 10
---
=== theory
`select` picks (and can compute) columns. It is a transformation, so it returns a new DataFrame. There are several equivalent ways to refer to a column:

```python
from pyspark.sql import functions as F

df.select("name", "salary")              # column names as strings
df.select(F.col("name"), F.col("salary")) # F.col(...) builds a Column object
df.select(df.name, df["salary"])          # attribute or key access on the DataFrame
```

`pyspark.sql.functions` is conventionally imported as `F`. Column objects are needed whenever you do more than name a column, for example to rename it with `alias`:

```python
df.select(F.col("name").alias("employee"), "dept").show()
```
```
+--------+-----+
|employee| dept|
+--------+-----+
|   Alice|  Eng|
...
```

`selectExpr` takes SQL snippets as strings, which is handy for quick renames and calculations:

```python
df.selectExpr("name", "salary * 12 AS yearly")
```

Selecting a column that does not exist fails right away with an `AnalysisException` (`UNRESOLVED_COLUMN`) that suggests the columns that do exist.
=== task
1. Create `contacts`: select `name` and `email` from `staff`, and show it.
2. Create `renamed`: select `name` renamed (aliased) to `employee` and `dept` renamed to `team`, using `F.col(...).alias(...)`.
=== hint
`staff.select(F.col("name").alias("employee"), F.col("dept").alias("team"))`
=== starter
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("Select").getOrCreate()
staff = spark.createDataFrame(
    [("Alice", "Eng", "alice@corp.io", 8200), ("Bilal", "Sales", "bilal@corp.io", 5100), ("Chloe", "Eng", "chloe@corp.io", 7600)],
    ["name", "dept", "email", "salary"],
)

# 1. contacts = ...

# 2. renamed = ...
=== solution
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("Select").getOrCreate()
staff = spark.createDataFrame(
    [("Alice", "Eng", "alice@corp.io", 8200), ("Bilal", "Sales", "bilal@corp.io", 5100), ("Chloe", "Eng", "chloe@corp.io", 7600)],
    ["name", "dept", "email", "salary"],
)

# 1. contacts = ...
contacts = staff.select("name", "email")
contacts.show()

# 2. renamed = ...
renamed = staff.select(F.col("name").alias("employee"), F.col("dept").alias("team"))
=== tests
expr | contacts has only name and email | contacts.columns == ["name", "email"]
expr | renamed has employee and team | renamed.columns == ["employee", "team"]
expr | renamed keeps the values | [tuple(r) for r in renamed.collect()] == [("Alice", "Eng"), ("Bilal", "Sales"), ("Chloe", "Eng")]
code | Uses alias | /\.alias\(/
includes | Shows contacts | +-----+-------------+\n| name|        email|\n+-----+-------------+\n|Alice|alice@corp.io|
