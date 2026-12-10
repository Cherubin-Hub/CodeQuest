---
title: Transformations, Actions and Lazy Evaluation
kind: theory_practice
xp: 10
---
=== theory
Spark operations come in two kinds:

- **Transformations** describe a *new* DataFrame from an existing one: `filter`, `select`, `withColumn`, `groupBy`, `join`, `orderBy`... They return a DataFrame immediately **without touching the data**.
- **Actions** ask for a result: `count()`, `show()`, `collect()`, `first()`, `take(n)`, writing a file... An action makes Spark actually run the work.

This is called **lazy evaluation**. Each transformation only adds a step to a *plan*. When an action arrives, Spark looks at the whole plan, optimizes it (for example, filtering early so less data moves around), and only then runs it on the cluster.

```python
df = spark.range(1, 1_000_001)          # transformation: nothing runs yet
big = df.filter(df.id > 999_990)       # transformation: still nothing
print(big)                              # DataFrame[id: bigint]  <- just a description
print(big.count())                      # action: Spark runs the plan -> 10
```

Printing a DataFrame shows only its **schema** (`DataFrame[id: bigint]`), never its rows. To see rows, use an action like `show()`. `df.explain()` prints the plan Spark built.

A handy rule: if a method returns a DataFrame, it is a transformation. If it returns a number, a list, or prints, it is an action.
=== task
`df` holds the numbers 1 to 10.
1. Create `evens = df.filter(df.id % 2 == 0)` (a transformation).
2. Store the result of the action `evens.count()` in `n`.
3. Print `n`.
=== hint
`evens.count()` returns a plain Python `int`.
=== starter
from pyspark.sql import SparkSession

spark = SparkSession.builder.appName("Lazy").getOrCreate()
df = spark.range(1, 11)

# 1. evens = ...

# 2. n = ...

# 3. print n
=== solution
from pyspark.sql import SparkSession

spark = SparkSession.builder.appName("Lazy").getOrCreate()
df = spark.range(1, 11)

# 1. evens = ...
evens = df.filter(df.id % 2 == 0)

# 2. n = ...
n = evens.count()

# 3. print n
print(n)
=== tests
expr | evens is a DataFrame (a transformation result) | type(evens).__name__ == "DataFrame"
expr | evens keeps only even ids | [r.id for r in evens.collect()] == [2, 4, 6, 8, 10]
expr | n is the int returned by count() | isinstance(n, int) and n == 5
output | Prints 5 | 5
