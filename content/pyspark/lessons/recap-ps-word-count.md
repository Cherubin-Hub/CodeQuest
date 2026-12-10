---
title: Recap: Word Count, Two Ways
kind: mastery
xp: 25
gems: 5
---
=== theory
Word count is the "hello world" of big data. Here it is with both APIs.

**RDD version**, reading lines with `sc.textFile`:

```python
counts = (sc.textFile("book.txt")                       # one item per line
            .flatMap(lambda line: line.lower().split())  # one item per word
            .map(lambda w: (w, 1))                       # (word, 1) pairs
            .reduceByKey(lambda a, b: a + b))            # sum per word (a shuffle)
```

**DataFrame version**, reading lines with `spark.read.text` (one `value` column):

```python
words = (spark.read.text("book.txt")
         .select(F.explode(F.split(F.lower(F.col("value")), " ")).alias("word"))
         .filter(F.col("word") != "")
         .groupBy("word").count())
```

`F.split` turns each line into an array of words and `F.explode` turns an array into **one row per element**. Both versions do the same work; the DataFrame one is usually faster because Spark optimizes it.
=== task
`poem.txt` is created for you. Lower-case everything and split on single spaces.
1. `rdd_counts`: word counts with the RDD API (`textFile`, `flatMap`, `map`, `reduceByKey`), as a Python list sorted by count descending, then word ascending (sort in Python with `sorted(..., key=lambda kv: (-kv[1], kv[0]))`).
2. `df_counts`: word counts with the DataFrame API (`read.text`, `split`, `explode`, `groupBy().count()`), sorted by `count` descending then `word`. Show the top 3 with `df_counts.show(3)`.
=== hint
For the RDD: `sc.textFile("poem.txt").flatMap(lambda l: l.lower().split(" ")).map(lambda w: (w, 1)).reduceByKey(lambda a, b: a + b).collect()`.
=== setup
open("poem.txt", "w").write("The rain falls on the plain\nthe rain in Spain\nFalls mainly on the plain\n")
=== starter
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("WordCount").getOrCreate()
sc = spark.sparkContext

# 1. rdd_counts = ...

# 2. df_counts = ...
=== solution
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("WordCount").getOrCreate()
sc = spark.sparkContext

# 1. rdd_counts = ...
pairs = (sc.textFile("poem.txt")
         .flatMap(lambda line: line.lower().split(" "))
         .map(lambda w: (w, 1))
         .reduceByKey(lambda a, b: a + b)
         .collect())
rdd_counts = sorted(pairs, key=lambda kv: (-kv[1], kv[0]))

# 2. df_counts = ...
df_counts = (spark.read.text("poem.txt")
             .select(F.explode(F.split(F.lower(F.col("value")), " ")).alias("word"))
             .groupBy("word").count()
             .orderBy(F.desc("count"), "word"))
df_counts.show(3)
=== tests
expr | rdd_counts starts with the most common words | rdd_counts[:4] == [("the", 4), ("falls", 2), ("on", 2), ("plain", 2)]
expr | rdd_counts covers every word | len(rdd_counts) == 8 and sum(c for _, c in rdd_counts) == 15
expr | df_counts matches the RDD result | [tuple(r) for r in df_counts.collect()] == rdd_counts
code | Uses reduceByKey | /reduceByKey\(/
code | Uses explode | /explode\(/
output | Shows the top 3 words | +-----+-----+\n| word|count|\n+-----+-----+\n|  the|    4|\n|falls|    2|\n|   on|    2|\n+-----+-----+\nonly showing top 3 rows
