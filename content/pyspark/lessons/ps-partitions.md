---
title: Partitions, the Driver and Executors
kind: theory_practice
xp: 10
---
=== theory
A Spark application has two kinds of processes:

- The **driver** runs your Python program. It builds the plan, splits it into **tasks**, and collects results.
- **Executors** run on the worker machines. Each executor processes some **partitions** of the data, one task per partition.

A **partition** is a chunk of a dataset. More partitions means more tasks that can run in parallel (up to the number of CPU cores available). Data that has to move between executors, for example to group by a key, causes a **shuffle**, which is the most expensive thing Spark does.

Under every DataFrame sits an **RDD** (Resilient Distributed Dataset), Spark's low-level collection. The `SparkContext` (`spark.sparkContext`) can turn a Python list into an RDD and choose how many partitions to use:

```python
sc = spark.sparkContext
rdd = sc.parallelize([10, 20, 30, 40, 50, 60], 3)   # 3 partitions
print(rdd.getNumPartitions())     # 3
print(rdd.glom().collect())       # [[10, 20], [30, 40], [50, 60]]
print(rdd.sum())                  # 210 (each executor sums its part, the driver adds them up)
```

`glom()` turns each partition into a list, so you can *see* how the data was split. DataFrames have partitions too: `df.rdd.getNumPartitions()` tells you how many, and `df.repartition(8)` redistributes the rows into 8.

`collect()` brings **every** row back to the driver. That is fine for small results, but on a real cluster it can run the driver out of memory, so prefer `show()`, `take(n)` or writing files for big data.
=== task
1. Create `rdd` from the numbers 1 to 8 (`range(1, 9)`) with **4** partitions.
2. Store `rdd.getNumPartitions()` in `parts`.
3. Store `rdd.glom().collect()` in `layout` and print it.
4. Store the total of all numbers (`rdd.sum()`) in `total`.
=== hint
`sc.parallelize(range(1, 9), 4)` splits 8 numbers into 4 partitions of 2.
=== starter
from pyspark.sql import SparkSession

spark = SparkSession.builder.appName("Partitions").master("local[*]").getOrCreate()
sc = spark.sparkContext

# 1. rdd = ...

# 2. parts = ...

# 3. layout = ... and print it

# 4. total = ...
=== solution
from pyspark.sql import SparkSession

spark = SparkSession.builder.appName("Partitions").master("local[*]").getOrCreate()
sc = spark.sparkContext

# 1. rdd = ...
rdd = sc.parallelize(range(1, 9), 4)

# 2. parts = ...
parts = rdd.getNumPartitions()

# 3. layout = ... and print it
layout = rdd.glom().collect()
print(layout)

# 4. total = ...
total = rdd.sum()
=== tests
expr | The RDD has 4 partitions | parts == 4 and rdd.getNumPartitions() == 4
expr | layout shows 4 partitions of 2 numbers | layout == [[1, 2], [3, 4], [5, 6], [7, 8]]
expr | total is 36 | total == 36
includes | Prints the partition layout | [[1, 2], [3, 4], [5, 6], [7, 8]]
