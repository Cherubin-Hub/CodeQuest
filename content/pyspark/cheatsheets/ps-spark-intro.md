## Introduction to Spark
- Spark splits data into **partitions** and processes them in parallel on **executors**; the **driver** runs your program, plans the work and collects results.
- Start every job with `spark = SparkSession.builder.appName("App").master("local[*]").getOrCreate()`.
- **Transformations** (`filter`, `select`, `withColumn`, `groupBy`, `join`...) are lazy and return a new DataFrame.
- **Actions** (`show`, `count`, `collect`, `first`, `take`, `write`) trigger execution of the whole optimized plan.
- `print(df)` shows only the schema; `df.explain()` shows the plan.
- `sc = spark.sparkContext`; `sc.parallelize(data, n)` makes an RDD with `n` partitions; `rdd.getNumPartitions()`, `rdd.glom().collect()`.
- Shuffles (moving data between executors, e.g. for `groupBy` or `join`) are the expensive part; `collect()` pulls everything to the driver.
