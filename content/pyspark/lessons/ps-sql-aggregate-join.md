---
title: Grouping and Joining in SQL
kind: theory_practice
xp: 15
---
=== theory
Spark SQL supports `GROUP BY`, `HAVING` and joins between any registered views:

```python
spark.sql("""
    SELECT c.country,
           COUNT(*)              AS orders,
           ROUND(SUM(o.amount), 2) AS revenue
    FROM orders o
    JOIN customers c ON o.customer_id = c.customer_id
    GROUP BY c.country
    HAVING SUM(o.amount) > 50
    ORDER BY revenue DESC
""")
```

- Give each table a short **alias** (`orders o`) and prefix columns with it (`o.amount`) when both tables have a column with the same name.
- `JOIN` means inner join; `LEFT JOIN`, `RIGHT JOIN`, `FULL OUTER JOIN`, `LEFT SEMI JOIN` and `LEFT ANTI JOIN` work too.
- `WHERE` filters rows **before** grouping, `HAVING` filters groups **after** aggregating.
- `ORDER BY` can use a select alias such as `revenue`.

The result is a DataFrame, so you can continue with Python methods: `spark.sql(...).filter(...).show()`.
=== task
Register `customers` and `orders` as views with the same names, then create `by_country` with one SQL query that:
1. joins orders to customers on `customer_id`,
2. keeps only orders with `status = 'paid'`,
3. groups by `country`, computing `orders` (`COUNT(*)`) and `revenue` (`SUM(amount)` rounded to 2 decimals),
4. keeps countries whose revenue is more than `40`,
5. orders by `revenue` descending.

Show `by_country`.
=== hint
Put the status test in `WHERE` and the revenue test in `HAVING SUM(o.amount) > 40`.
=== starter
from pyspark.sql import SparkSession

spark = SparkSession.builder.appName("SQLGroupJoin").getOrCreate()
customers = spark.createDataFrame(
    [("c1", "Ines", "PT"), ("c2", "Omar", "EG"), ("c3", "Pia", "SE"), ("c4", "Rui", "PT")],
    ["customer_id", "name", "country"],
)
orders = spark.createDataFrame(
    [("o1", "c1", 30.0, "paid"), ("o2", "c2", 25.5, "paid"), ("o3", "c4", 22.25, "paid"),
     ("o4", "c3", 90.0, "refunded"), ("o5", "c2", 20.0, "paid"), ("o6", "c3", 15.0, "paid")],
    ["order_id", "customer_id", "amount", "status"],
)

# register the views, then:
# by_country = spark.sql("""...""")
=== solution
from pyspark.sql import SparkSession

spark = SparkSession.builder.appName("SQLGroupJoin").getOrCreate()
customers = spark.createDataFrame(
    [("c1", "Ines", "PT"), ("c2", "Omar", "EG"), ("c3", "Pia", "SE"), ("c4", "Rui", "PT")],
    ["customer_id", "name", "country"],
)
orders = spark.createDataFrame(
    [("o1", "c1", 30.0, "paid"), ("o2", "c2", 25.5, "paid"), ("o3", "c4", 22.25, "paid"),
     ("o4", "c3", 90.0, "refunded"), ("o5", "c2", 20.0, "paid"), ("o6", "c3", 15.0, "paid")],
    ["order_id", "customer_id", "amount", "status"],
)

customers.createOrReplaceTempView("customers")
orders.createOrReplaceTempView("orders")

by_country = spark.sql("""
    SELECT c.country,
           COUNT(*) AS orders,
           ROUND(SUM(o.amount), 2) AS revenue
    FROM orders o
    JOIN customers c ON o.customer_id = c.customer_id
    WHERE o.status = 'paid'
    GROUP BY c.country
    HAVING SUM(o.amount) > 40
    ORDER BY revenue DESC
""")
by_country.show()
=== tests
code | Uses GROUP BY and HAVING | /GROUP\s+BY[\s\S]*HAVING/i
expr | by_country has country, orders, revenue | by_country.columns == ["country", "orders", "revenue"]
expr | paid revenue per country above 40, biggest first | [tuple(r) for r in by_country.collect()] == [("PT", 2, 52.25), ("EG", 2, 45.5)]
output | Shows revenue by country | +-------+------+-------+\n|country|orders|revenue|\n+-------+------+-------+\n|     PT|     2|  52.25|\n|     EG|     2|   45.5|\n+-------+------+-------+
