---
title: Querying with Spark SQL
kind: theory_practice
xp: 15
---
=== theory
Everything you can do with DataFrame methods you can also do in **SQL**. Register a DataFrame as a temporary view, then query it with `spark.sql(...)`, which returns a DataFrame:

```python
employees.createOrReplaceTempView("employees")

top = spark.sql("""
    SELECT name, dept, salary
    FROM employees
    WHERE salary > 6000
    ORDER BY salary DESC
    LIMIT 3
""")
top.show()
```

- A temp view is just a name for the DataFrame, valid for this SparkSession. Nothing is copied.
- SQL and DataFrame code compile to the **same plan**, so pick whichever is clearer. Many teams mix them: SQL for a query, Python for the plumbing around it.
- Strings use single quotes (`WHERE dept = 'Eng'`), comparisons use a single `=`, and keywords are case-insensitive.
- Column names in the result follow the expressions: `SELECT salary * 12` gives a column called `(salary * 12)`, so add `AS yearly` to name it.

`CASE WHEN ... THEN ... ELSE ... END`, `LIKE`, `IN (...)`, `BETWEEN`, `IS NULL` and functions such as `UPPER`, `ROUND` and `COALESCE` all work as in other SQL databases.
=== task
1. Register `employees` as a temp view named `employees`.
2. `eng`: with `spark.sql`, select `name` and `salary * 12 AS yearly` for employees in the `'Eng'` department, ordered by `yearly` descending. Show it.
3. `banded`: with `spark.sql`, select `name` and a column `band` that is `'high'` when `salary >= 7000`, otherwise `'standard'` (use `CASE WHEN`), ordered by `name`.
=== hint
`CASE WHEN salary >= 7000 THEN 'high' ELSE 'standard' END AS band`
=== starter
from pyspark.sql import SparkSession

spark = SparkSession.builder.appName("SparkSQL").getOrCreate()
employees = spark.createDataFrame(
    [("Alice", "Eng", 8200), ("Bilal", "Sales", 5100), ("Chloe", "Eng", 6900), ("Dario", "Sales", 7300)],
    ["name", "dept", "salary"],
)

# 1. register the view

# 2. eng = spark.sql("...")

# 3. banded = spark.sql("...")
=== solution
from pyspark.sql import SparkSession

spark = SparkSession.builder.appName("SparkSQL").getOrCreate()
employees = spark.createDataFrame(
    [("Alice", "Eng", 8200), ("Bilal", "Sales", 5100), ("Chloe", "Eng", 6900), ("Dario", "Sales", 7300)],
    ["name", "dept", "salary"],
)

# 1. register the view
employees.createOrReplaceTempView("employees")

# 2. eng = spark.sql("...")
eng = spark.sql("""
    SELECT name, salary * 12 AS yearly
    FROM employees
    WHERE dept = 'Eng'
    ORDER BY yearly DESC
""")
eng.show()

# 3. banded = spark.sql("...")
banded = spark.sql("""
    SELECT name,
           CASE WHEN salary >= 7000 THEN 'high' ELSE 'standard' END AS band
    FROM employees
    ORDER BY name
""")
=== tests
code | Registers a temp view | /createOrReplaceTempView\(\s*["']employees["']\s*\)/
code | Uses spark.sql | /spark\.sql\(/
expr | eng has name and yearly | eng.columns == ["name", "yearly"]
expr | eng lists Eng staff by yearly pay | [tuple(r) for r in eng.collect()] == [("Alice", 98400), ("Chloe", 82800)]
expr | banded labels every employee | [tuple(r) for r in banded.collect()] == [("Alice", "high"), ("Bilal", "standard"), ("Chloe", "standard"), ("Dario", "high")]
output | Shows the Eng salaries | +-----+------+\n| name|yearly|\n+-----+------+\n|Alice| 98400|\n|Chloe| 82800|\n+-----+------+
