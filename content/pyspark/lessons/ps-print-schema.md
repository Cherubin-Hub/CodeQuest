---
title: Inspecting Schemas
kind: theory_practice
xp: 10
---
=== theory
Every DataFrame has a **schema**: the name, type, and nullability of each column. When you pass plain Python values, Spark **infers** the types:

| Python value | Spark type | `printSchema()` name | `dtypes` name |
|---|---|---|---|
| `int` | `LongType` | `long` | `bigint` |
| `float` | `DoubleType` | `double` | `double` |
| `str` | `StringType` | `string` | `string` |
| `bool` | `BooleanType` | `boolean` | `boolean` |
| `datetime.date` | `DateType` | `date` | `date` |

Three ways to inspect a schema:

```python
df = spark.createDataFrame([("Pen", 3, 1.5, True)], ["item", "qty", "price", "in_stock"])
df.printSchema()
```
```
root
 |-- item: string (nullable = true)
 |-- qty: long (nullable = true)
 |-- price: double (nullable = true)
 |-- in_stock: boolean (nullable = true)
```
```python
print(df.columns)   # ['item', 'qty', 'price', 'in_stock']
print(df.dtypes)    # [('item', 'string'), ('qty', 'bigint'), ('price', 'double'), ('in_stock', 'boolean')]
print(df.schema)    # StructType([StructField('item', StringType(), True), ...])
```

Inferred columns are always `nullable = true`. A column needs at least one non-`None` value to infer its type, and all values in a column must have the same Python type: mixing `3` and `2.5` raises a `CANNOT_MERGE_TYPE` error, so write `3.0` when a column holds decimals.
=== task
1. Create `books` from the rows `("Dune", 1965, 9.99, True)` and `("Emma", 1815, 4.5, False)` with the columns `title`, `year`, `price`, `available`.
2. Call `books.printSchema()`.
3. Store `books.columns` in `names` and `dict(books.dtypes)` in `types`.
=== hint
`dict(books.dtypes)` turns the list of `(name, type)` pairs into a dictionary like `{"title": "string", ...}`.
=== starter
from pyspark.sql import SparkSession

spark = SparkSession.builder.appName("Schemas").getOrCreate()

# 1. books = ...

# 2. print the schema

# 3. names = ...  types = ...
=== solution
from pyspark.sql import SparkSession

spark = SparkSession.builder.appName("Schemas").getOrCreate()

# 1. books = ...
books = spark.createDataFrame(
    [("Dune", 1965, 9.99, True), ("Emma", 1815, 4.5, False)],
    ["title", "year", "price", "available"],
)

# 2. print the schema
books.printSchema()

# 3. names = ...  types = ...
names = books.columns
types = dict(books.dtypes)
=== tests
expr | names lists the columns in order | names == ["title", "year", "price", "available"]
expr | types maps year to bigint and price to double | types == {"title": "string", "year": "bigint", "price": "double", "available": "boolean"}
output | Prints the schema tree | root\n |-- title: string (nullable = true)\n |-- year: long (nullable = true)\n |-- price: double (nullable = true)\n |-- available: boolean (nullable = true)
