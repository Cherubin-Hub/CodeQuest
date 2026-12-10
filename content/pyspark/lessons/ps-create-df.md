---
title: Your First DataFrame
kind: theory_practice
xp: 10
---
=== theory
A **DataFrame** is a distributed table: rows of data with named, typed columns, like a spreadsheet or a SQL table that can be spread across a cluster.

The quickest way to make one is `spark.createDataFrame(data, columns)`, where `data` is a list of tuples (one tuple per row) and `columns` is a list of column names:

```python
data = [("Laptop", "Electronics", 999.0),
        ("Desk", "Furniture", 249.5)]
products = spark.createDataFrame(data, ["product", "category", "price"])
products.show()
```
```
+-------+-----------+-----+
|product|   category|price|
+-------+-----------+-----+
| Laptop|Electronics|999.0|
|   Desk|  Furniture|249.5|
+-------+-----------+-----+
```

How `show()` prints a table:
- Each column is as wide as its longest value (at least 3 characters), and values are **right-aligned**.
- Strings longer than 20 characters are cut to 17 characters plus `...`. Use `show(truncate=False)` to see full values (they are then left-aligned).
- `show(n)` prints only the first `n` rows (20 by default) and adds `only showing top n rows` when there are more.
- A missing value (Python `None`) is printed as `null`.

`df.count()` returns the number of rows, and `df.columns` returns the column names as a list.
=== task
1. Create a DataFrame `people` from these rows with the columns `name`, `city`, `age`:
   - `("Ana", "Lisbon", 31)`
   - `("Bram", "Utrecht", 27)`
   - `("Chen", "Taipei", 45)`
2. Call `people.show()`.
=== hint
`spark.createDataFrame([("Ana", "Lisbon", 31), ...], ["name", "city", "age"])`
=== starter
from pyspark.sql import SparkSession

spark = SparkSession.builder.appName("FirstDataFrame").getOrCreate()

# 1. people = spark.createDataFrame(...)

# 2. show it
=== solution
from pyspark.sql import SparkSession

spark = SparkSession.builder.appName("FirstDataFrame").getOrCreate()

# 1. people = spark.createDataFrame(...)
people = spark.createDataFrame(
    [("Ana", "Lisbon", 31), ("Bram", "Utrecht", 27), ("Chen", "Taipei", 45)],
    ["name", "city", "age"],
)

# 2. show it
people.show()
=== tests
expr | people has the columns name, city, age | people.columns == ["name", "city", "age"]
expr | people has 3 rows | people.count() == 3
output | Shows the table | +----+-------+---+\n|name|   city|age|\n+----+-------+---+\n| Ana| Lisbon| 31|\n|Bram|Utrecht| 27|\n|Chen| Taipei| 45|\n+----+-------+---+
