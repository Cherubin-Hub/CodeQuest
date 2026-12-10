---
title: Mastery: Top Products per Category in SQL
kind: mastery
xp: 25
gems: 5
---
=== theory
Window functions are available in SQL with an `OVER (...)` clause:

```sql
ROW_NUMBER() OVER (PARTITION BY category ORDER BY revenue DESC) AS rn
SUM(revenue) OVER (PARTITION BY category)                       AS category_total
```

A window result can't be filtered in the same `SELECT` that computes it (SQL evaluates `WHERE` before windows), so compute it in a **CTE** (a named subquery written with `WITH`) and filter outside:

```python
spark.sql("""
    WITH ranked AS (
        SELECT category, product, revenue,
               ROW_NUMBER() OVER (PARTITION BY category ORDER BY revenue DESC) AS rn
        FROM product_sales
    )
    SELECT category, product, revenue
    FROM ranked
    WHERE rn <= 2
    ORDER BY category, rn
""")
```

You can also aggregate first and rank the aggregated rows in the next step: a CTE can read from another CTE.
=== task
Register `sales` as the view `sales`. Then build `top2` with **one** `spark.sql` query that:
1. in a CTE `totals`, sums `amount` per `category` and `product` as `revenue`,
2. in a CTE `ranked`, adds `rn` = `ROW_NUMBER()` over each `category` ordered by `revenue` descending,
3. returns `category`, `product`, `revenue`, `rn` for rows with `rn <= 2`, ordered by `category` then `rn`.

Show `top2`.
=== hint
`WITH totals AS (SELECT category, product, SUM(amount) AS revenue FROM sales GROUP BY category, product), ranked AS (SELECT ..., ROW_NUMBER() OVER (...) AS rn FROM totals) SELECT ...`
=== starter
from pyspark.sql import SparkSession

spark = SparkSession.builder.appName("TopProductsSQL").getOrCreate()
sales = spark.createDataFrame(
    [("Books", "Atlas", 20), ("Books", "Novel", 35), ("Books", "Atlas", 30), ("Books", "Comics", 12),
     ("Games", "Chess", 40), ("Games", "Puzzle", 15), ("Games", "Cards", 22), ("Games", "Puzzle", 10)],
    ["category", "product", "amount"],
)

# top2 = spark.sql("""...""")
=== solution
from pyspark.sql import SparkSession

spark = SparkSession.builder.appName("TopProductsSQL").getOrCreate()
sales = spark.createDataFrame(
    [("Books", "Atlas", 20), ("Books", "Novel", 35), ("Books", "Atlas", 30), ("Books", "Comics", 12),
     ("Games", "Chess", 40), ("Games", "Puzzle", 15), ("Games", "Cards", 22), ("Games", "Puzzle", 10)],
    ["category", "product", "amount"],
)

sales.createOrReplaceTempView("sales")

top2 = spark.sql("""
    WITH totals AS (
        SELECT category, product, SUM(amount) AS revenue
        FROM sales
        GROUP BY category, product
    ),
    ranked AS (
        SELECT category, product, revenue,
               ROW_NUMBER() OVER (PARTITION BY category ORDER BY revenue DESC) AS rn
        FROM totals
    )
    SELECT category, product, revenue, rn
    FROM ranked
    WHERE rn <= 2
    ORDER BY category, rn
""")
top2.show()
=== tests
code | Uses a CTE with WITH | /WITH\s+\w+\s+AS\s*\(/i
code | Uses ROW_NUMBER() OVER | /ROW_NUMBER\(\)\s*OVER/i
expr | top2 has the four columns | top2.columns == ["category", "product", "revenue", "rn"]
expr | top2 keeps the best two per category | [tuple(r) for r in top2.collect()] == [("Books", "Atlas", 50, 1), ("Books", "Novel", 35, 2), ("Games", "Chess", 40, 1), ("Games", "Puzzle", 25, 2)]
output | Shows the top products | +--------+-------+-------+---+\n|category|product|revenue| rn|\n+--------+-------+-------+---+\n|   Books|  Atlas|     50|  1|\n|   Books|  Novel|     35|  2|\n|   Games|  Chess|     40|  1|\n|   Games| Puzzle|     25|  2|\n+--------+-------+-------+---+
