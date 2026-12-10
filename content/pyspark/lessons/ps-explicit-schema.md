---
title: Explicit Schemas: DDL and StructType
kind: theory_practice
xp: 15
---
=== theory
Inference is convenient, but production jobs usually **declare** the schema. It documents the data, picks precise types (an `int` instead of a `long`), and catches bad input early.

**Option 1: a DDL string**, the same syntax as a SQL `CREATE TABLE`:

```python
df = spark.createDataFrame([(1, "Pen", 1.5)], "id INT, item STRING, price DOUBLE")
```

**Option 2: `StructType` and `StructField`** from `pyspark.sql.types`:

```python
from pyspark.sql.types import StructType, StructField, IntegerType, StringType, DoubleType

schema = StructType([
    StructField("id", IntegerType(), False),     # False = nullable: no nulls allowed
    StructField("item", StringType(), True),
    StructField("price", DoubleType(), True),
])
df = spark.createDataFrame([(1, "Pen", 1.5)], schema)
df.printSchema()
```
```
root
 |-- id: integer (nullable = false)
 |-- item: string (nullable = true)
 |-- price: double (nullable = true)
```

Common types: `StringType`, `IntegerType` (32-bit, prints as `integer`), `LongType` (64-bit), `DoubleType`, `BooleanType`, `DateType`, `TimestampType`.

With an explicit schema Spark **checks** every value. Passing the Python int `2` for a `DoubleType` column raises `FIELD_DATA_TYPE_UNACCEPTABLE` (write `2.0`), and `None` in a non-nullable column raises `FIELD_NOT_NULLABLE`.
=== task
1. Build `schema`, a `StructType` with:
   - `sku`: `StringType`, **not** nullable
   - `stock`: `IntegerType`, nullable
   - `price`: `DoubleType`, nullable
2. Create `inventory` from `[("A-1", 12, 3.5), ("B-7", None, 20.0)]` using `schema`.
3. Call `inventory.printSchema()`.
=== hint
`StructField("sku", StringType(), False)`. The second row's `None` stock is fine because `stock` is nullable.
=== starter
from pyspark.sql import SparkSession
from pyspark.sql.types import StructType, StructField, StringType, IntegerType, DoubleType

spark = SparkSession.builder.appName("ExplicitSchema").getOrCreate()

# 1. schema = StructType([...])

# 2. inventory = ...

# 3. print the schema
=== solution
from pyspark.sql import SparkSession
from pyspark.sql.types import StructType, StructField, StringType, IntegerType, DoubleType

spark = SparkSession.builder.appName("ExplicitSchema").getOrCreate()

# 1. schema = StructType([...])
schema = StructType([
    StructField("sku", StringType(), False),
    StructField("stock", IntegerType(), True),
    StructField("price", DoubleType(), True),
])

# 2. inventory = ...
inventory = spark.createDataFrame([("A-1", 12, 3.5), ("B-7", None, 20.0)], schema)

# 3. print the schema
inventory.printSchema()
=== tests
expr | schema is a StructType with sku, stock, price | isinstance(schema, StructType) and schema.names == ["sku", "stock", "price"]
expr | sku is not nullable | schema["sku"].nullable is False and schema["stock"].nullable is True
expr | inventory uses the declared types | inventory.dtypes == [("sku", "string"), ("stock", "int"), ("price", "double")]
expr | inventory has both rows | inventory.count() == 2
output | Prints the schema | root\n |-- sku: string (nullable = false)\n |-- stock: integer (nullable = true)\n |-- price: double (nullable = true)
