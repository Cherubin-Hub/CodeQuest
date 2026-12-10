---
title: Reading CSV Files
kind: theory_practice
xp: 15
---
=== theory
Real data lives in files. `spark.read` returns a **DataFrameReader**:

```python
df = spark.read.csv("data/sales.csv", header=True, inferSchema=True)

# the same, written with options
df = (spark.read
      .option("header", True)
      .option("inferSchema", True)
      .csv("data/sales.csv"))
```

- `header=True` uses the first line as column names. Without it, columns are named `_c0`, `_c1`, ... and the header becomes a data row.
- `inferSchema=True` scans the data to guess types (`integer`, `double`, `boolean`, `date`, ...). Without it, **every column is a string**.
- Empty fields become `null`.
- `sep=";"` changes the delimiter.
- The path can be a single file, a folder of files, or a pattern like `"logs/*.csv"`: Spark reads them all in parallel, one or more partitions per file.

Inferring the schema means reading the data an extra time. For big or important jobs, pass the schema yourself, which is faster and protects you from surprises:

```python
df = spark.read.csv("data/sales.csv", header=True, schema="id INT, region STRING, amount DOUBLE")
```

> In these lessons the files are created for you in the working folder before your code runs (here: `orders.csv`). On a real cluster the path would point to HDFS, S3, ADLS or similar storage.
=== task
`orders.csv` looks like this:

```
order_id,customer,amount,paid
1001,ana,19.99,true
1002,bo,,false
1003,cy,42.5,true
1004,ana,7.0,true
```

1. `raw`: read it with `header=True` but **without** `inferSchema`, and store `dict(raw.dtypes)` in `raw_types`.
2. `orders`: read it with `header=True` and `inferSchema=True`. Call `orders.printSchema()`.
3. `paid_total`: the sum of `amount` for rows where `paid` is true, as a Python number (round it to 2 decimals in Python or Spark).
=== hint
`orders.filter(F.col("paid")).agg(F.sum("amount").alias("t")).first().t` sums the paid amounts; `paid` is already a boolean column after inference.
=== setup
open("orders.csv", "w").write("order_id,customer,amount,paid\n1001,ana,19.99,true\n1002,bo,,false\n1003,cy,42.5,true\n1004,ana,7.0,true\n")
=== starter
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("ReadCSV").getOrCreate()

# 1. raw = ...   raw_types = ...

# 2. orders = ... and print its schema

# 3. paid_total = ...
=== solution
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder.appName("ReadCSV").getOrCreate()

# 1. raw = ...   raw_types = ...
raw = spark.read.csv("orders.csv", header=True)
raw_types = dict(raw.dtypes)

# 2. orders = ... and print its schema
orders = spark.read.csv("orders.csv", header=True, inferSchema=True)
orders.printSchema()

# 3. paid_total = ...
paid_total = round(orders.filter(F.col("paid")).agg(F.sum("amount").alias("t")).first().t, 2)
=== tests
expr | Without inferSchema every column is a string | raw_types == {"order_id": "string", "customer": "string", "amount": "string", "paid": "string"}
expr | orders has 4 rows with a null amount | orders.count() == 4 and orders.filter(F.col("amount").isNull()).count() == 1
expr | inferSchema finds int, double and boolean | dict(orders.dtypes) == {"order_id": "int", "customer": "string", "amount": "double", "paid": "boolean"}
expr | paid_total is 69.49 | paid_total == 69.49
output | Prints the inferred schema | root\n |-- order_id: integer (nullable = true)\n |-- customer: string (nullable = true)\n |-- amount: double (nullable = true)\n |-- paid: boolean (nullable = true)
