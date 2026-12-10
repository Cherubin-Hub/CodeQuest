---
title: Hello, Spark
kind: theory_practice
xp: 10
---
=== theory
**Apache Spark** is an engine for processing data that is too big (or too slow) for one computer. It splits a dataset into chunks called **partitions**, sends them to many machines, works on them in parallel, and combines the results. **PySpark** is Spark's Python API: you write ordinary Python, and Spark runs it across a cluster.

Every PySpark program starts by creating a **SparkSession**, your entry point to Spark:

```python
from pyspark.sql import SparkSession

spark = (SparkSession.builder
         .appName("MyFirstApp")    # a name shown in the Spark UI and logs
         .master("local[*]")       # where to run: local[*] = this machine, all CPU cores
         .getOrCreate())           # reuse the running session or start a new one
```

- `appName(...)` labels your job.
- `master(...)` picks the cluster. `local[*]` runs everything on one machine, which is perfect for learning. On a real cluster this is usually set for you, so production code often leaves it out.
- `getOrCreate()` returns the existing session if there is one, so calling it twice is safe.

With a session you can build a **DataFrame**, a distributed table with named columns. `spark.range(n)` makes one with a single `id` column holding `0` to `n - 1`, and `show()` prints it:

```python
spark.range(3).show()
```
```
+---+
| id|
+---+
|  0|
|  1|
|  2|
+---+
```

> **About this course:** lessons run on a built-in local simulator of PySpark 3.5, right in your browser. The code you write is real PySpark: it runs unchanged with `pip install pyspark` or on a cluster.
=== task
1. Create a SparkSession named `spark` with the app name `"HelloSpark"` and master `"local[*]"`.
2. Create `numbers = spark.range(5)` and call `numbers.show()`.
=== hint
Chain the builder: `SparkSession.builder.appName("HelloSpark").master("local[*]").getOrCreate()`.
=== starter
from pyspark.sql import SparkSession

# 1. Build the SparkSession here
spark = None

# 2. Create numbers with spark.range(5) and show it
=== solution
from pyspark.sql import SparkSession

# 1. Build the SparkSession here
spark = (SparkSession.builder
         .appName("HelloSpark")
         .master("local[*]")
         .getOrCreate())

# 2. Create numbers with spark.range(5) and show it
numbers = spark.range(5)
numbers.show()
=== tests
code | Uses SparkSession.builder ... getOrCreate() | /SparkSession\s*\.builder[\s\S]*getOrCreate\(\)/
expr | The app is named HelloSpark | spark.sparkContext.appName == "HelloSpark"
expr | The master is local[*] | spark.sparkContext.master == "local[*]"
expr | numbers has 5 rows | numbers.count() == 5
includes | Shows the id column | +---+\n| id|\n+---+\n|  0|\n|  1|\n|  2|\n|  3|\n|  4|\n+---+
