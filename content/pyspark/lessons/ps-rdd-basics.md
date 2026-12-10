---
title: RDD Basics
kind: theory_practice
xp: 15
---
=== theory
Before DataFrames, Spark's main abstraction was the **RDD**: a distributed collection of arbitrary Python objects, processed with plain Python functions. DataFrames are faster (Spark can optimize their plans because it understands columns), but RDDs are still useful for unstructured data and they show how Spark works underneath.

```python
sc = spark.sparkContext
nums = sc.parallelize([1, 2, 3, 4, 5])

nums.map(lambda x: x * 10)            # transformation: one output per input
nums.filter(lambda x: x % 2 == 1)     # transformation: keep matching items
sc.parallelize(["a b", "c"]).flatMap(lambda s: s.split())   # 0..n outputs per input -> a, b, c

nums.collect()                        # action -> [1, 2, 3, 4, 5]
nums.count()                          # action -> 5
nums.reduce(lambda a, b: a + b)       # action -> 15
```

RDDs of `(key, value)` tuples are **pair RDDs** and get key-based operations:

```python
pairs = sc.parallelize([("tea", 2), ("coffee", 1), ("tea", 3)])
pairs.reduceByKey(lambda a, b: a + b).collect()   # [('tea', 5), ('coffee', 1)] (order not guaranteed)
pairs.mapValues(lambda v: v * 100)                # change values, keep keys
pairs.sortByKey()                                 # sort by key
```

The functions you pass to `reduce` and `reduceByKey` must be **associative** (`a + b` is, `a - b` isn't), because Spark combines partial results from each partition in any order. Just like DataFrames, transformations are lazy until an action runs.
=== task
1. `squares`: the squares of the odd numbers in `nums` (filter, then map), collected into a Python list.
2. `total`: the sum of all numbers in `nums` using `reduce`.
3. `per_fruit`: total quantity per fruit from `basket` using `reduceByKey`, sorted by key with `sortByKey()`, collected.
=== hint
`basket.reduceByKey(lambda a, b: a + b).sortByKey().collect()`
=== starter
from pyspark.sql import SparkSession

spark = SparkSession.builder.appName("RDDBasics").getOrCreate()
sc = spark.sparkContext

nums = sc.parallelize(range(1, 11), 3)
basket = sc.parallelize([("pear", 2), ("apple", 5), ("pear", 1), ("fig", 4), ("apple", 3)])

# 1. squares = ...

# 2. total = ...

# 3. per_fruit = ...
=== solution
from pyspark.sql import SparkSession

spark = SparkSession.builder.appName("RDDBasics").getOrCreate()
sc = spark.sparkContext

nums = sc.parallelize(range(1, 11), 3)
basket = sc.parallelize([("pear", 2), ("apple", 5), ("pear", 1), ("fig", 4), ("apple", 3)])

# 1. squares = ...
squares = nums.filter(lambda x: x % 2 == 1).map(lambda x: x * x).collect()

# 2. total = ...
total = nums.reduce(lambda a, b: a + b)

# 3. per_fruit = ...
per_fruit = basket.reduceByKey(lambda a, b: a + b).sortByKey().collect()
=== tests
expr | squares holds the odd squares | squares == [1, 9, 25, 49, 81]
expr | total is 55 | total == 55
expr | per_fruit sums quantities per fruit | per_fruit == [("apple", 8), ("fig", 4), ("pear", 3)]
code | Uses reduce | /\.reduce\(/
code | Uses reduceByKey | /\.reduceByKey\(/
