---
title: Final Project: Sales ETL Pipeline
kind: project
xp: 100
gems: 25
---
=== theory
Time to build a complete **ETL** (Extract, Transform, Load) job, the bread and butter of data engineering:

- **Extract**: read the raw files (`orders.csv` from the shop and `products.json` from the catalog, both created for you).
- **Transform**: clean messy values, remove duplicates and bad rows, join the product catalog, derive revenue and month, aggregate, and rank.
- **Load**: write the report as CSV files so other teams can use it.

The raw orders are messy on purpose: regions in mixed case with stray spaces, a status column that isn't consistently capitalized, a duplicated order, an order without a quantity, a refunded order, and an order for a product that isn't in the catalog.

A tip from real projects: build the pipeline step by step, calling `show()` after each step to check the intermediate result, then remove the extra `show()` calls when it works. Everything you need was covered in this course: `spark.read`, `trim`/`lower`/`initcap`, `dropDuplicates`, `na.drop`, `to_date`/`date_format`, joins, `groupBy().agg()`, windows, and `df.write`.
=== task
Build the pipeline. Each numbered variable is checked by the tests.

1. `orders`: read `orders.csv` with `header=True` and `inferSchema=True`.
2. `products`: read `products.json`.
3. `clean`, from `orders`:
   - drop duplicate rows by `order_id`,
   - drop rows with a null `qty`,
   - keep only rows whose `status`, trimmed and lower-cased, is `"completed"`,
   - replace `region` with its trimmed, `initcap` version (`" north "` becomes `"North"`),
   - replace `order_date` with `F.to_date("order_date")`.
4. `enriched`: inner-join `clean` with `products` on `product_id`, then add `revenue` = `qty * unit_price` rounded to 2 decimals and `month` = `date_format(order_date, "yyyy-MM")`.
5. `report`: per `month` and `region`: `orders` (row count), `units` (sum of `qty`) and `revenue` (sum of `revenue`, rounded to 2 decimals), sorted by `month`, then `revenue` descending. Show it.
6. `best_products`: for each `region`, the product `name` with the highest total `revenue` (sum per region and name, then `row_number` over a window partitioned by `region` ordered by revenue descending, keep row 1). Columns `region`, `name`, `revenue`, sorted by `region`.
7. Write `report` as CSV with a header to the folder `out/sales_report` using mode `"overwrite"`.
=== hint
Clean with one chain: `.dropDuplicates(["order_id"]).na.drop(subset=["qty"]).filter(F.lower(F.trim(F.col("status"))) == "completed").withColumn("region", F.initcap(F.trim(F.col("region")))).withColumn("order_date", F.to_date("order_date"))`.
=== setup
open("orders.csv", "w").write(
    "order_id,order_date,region,product_id,qty,status\n"
    "1,2024-01-03, north ,P1,3,completed\n"
    "2,2024-01-05,South,P2,1,COMPLETED\n"
    "2,2024-01-05,South,P2,1,COMPLETED\n"
    "3,2024-01-09,north,P3,,completed\n"
    "4,2024-01-20,NORTH,P2,3,refunded\n"
    "5,2024-02-02,south,P1,4,completed\n"
    "6,2024-02-14,North,P3,1, Completed\n"
    "7,2024-02-20,south,P3,2,completed\n"
    "8,2024-02-25,north,P9,1,completed\n"
)
open("products.json", "w").write(
    '{"product_id": "P1", "name": "Desk Lamp", "category": "Home", "unit_price": 24.5}\n'
    '{"product_id": "P2", "name": "Notebook", "category": "Office", "unit_price": 3.25}\n'
    '{"product_id": "P3", "name": "Headphones", "category": "Audio", "unit_price": 59.99}\n'
)
=== starter
from pyspark.sql import SparkSession
from pyspark.sql import functions as F
from pyspark.sql.window import Window

spark = SparkSession.builder.appName("SalesETL").getOrCreate()

# ---------- Extract ----------
# 1. orders = ...
# 2. products = ...

# ---------- Transform ----------
# 3. clean = ...
# 4. enriched = ...
# 5. report = ...
# 6. best_products = ...

# ---------- Load ----------
# 7. write report to out/sales_report
=== solution
from pyspark.sql import SparkSession
from pyspark.sql import functions as F
from pyspark.sql.window import Window

spark = SparkSession.builder.appName("SalesETL").getOrCreate()

# ---------- Extract ----------
orders = spark.read.csv("orders.csv", header=True, inferSchema=True)
products = spark.read.json("products.json")

# ---------- Transform ----------
clean = (orders
         .dropDuplicates(["order_id"])
         .na.drop(subset=["qty"])
         .filter(F.lower(F.trim(F.col("status"))) == "completed")
         .withColumn("region", F.initcap(F.trim(F.col("region"))))
         .withColumn("order_date", F.to_date("order_date")))

enriched = (clean.join(products, "product_id")
            .withColumn("revenue", F.round(F.col("qty") * F.col("unit_price"), 2))
            .withColumn("month", F.date_format("order_date", "yyyy-MM")))

report = (enriched.groupBy("month", "region")
          .agg(F.count("*").alias("orders"),
               F.sum("qty").alias("units"),
               F.round(F.sum("revenue"), 2).alias("revenue"))
          .orderBy("month", F.desc("revenue")))
report.show()

w = Window.partitionBy("region").orderBy(F.desc("revenue"))
best_products = (enriched.groupBy("region", "name")
                 .agg(F.sum("revenue").alias("revenue"))
                 .withColumn("rn", F.row_number().over(w))
                 .filter(F.col("rn") == 1)
                 .select("region", "name", "revenue")
                 .orderBy("region"))

# ---------- Load ----------
report.write.mode("overwrite").option("header", True).csv("out/sales_report")
=== tests
expr | 1. orders is read with a header and inferred types | orders.count() == 9 and dict(orders.dtypes)["qty"] == "int"
expr | 2. products is read from JSON | sorted(products.columns) == ["category", "name", "product_id", "unit_price"] and products.count() == 3
expr | 3. clean removes the duplicate, null qty and refunded orders | sorted(r.order_id for r in clean.collect()) == [1, 2, 5, 6, 7, 8]
expr | 3. clean normalizes regions | sorted(set(r.region for r in clean.collect())) == ["North", "South"]
expr | 3. clean converts order_date to a date | dict(clean.dtypes)["order_date"] == "date"
expr | 4. enriched drops the unknown product and adds revenue | sorted((r.order_id, r.revenue) for r in enriched.collect()) == [(1, 73.5), (2, 3.25), (5, 98.0), (6, 59.99), (7, 119.98)]
expr | 4. enriched adds the month | sorted(set(r.month for r in enriched.collect())) == ["2024-01", "2024-02"]
expr | 5. report summarizes month and region | report.columns == ["month", "region", "orders", "units", "revenue"] and [tuple(r) for r in report.collect()] == [("2024-01", "North", 1, 3, 73.5), ("2024-01", "South", 1, 1, 3.25), ("2024-02", "South", 2, 6, 217.98), ("2024-02", "North", 1, 1, 59.99)]
expr | 6. best_products picks the top product per region | [tuple(r) for r in best_products.collect()] == [("North", "Desk Lamp", 73.5), ("South", "Headphones", 119.98)]
expr | 7. the report folder was written | __import__("os").path.exists("out/sales_report/_SUCCESS")
expr | 7. the written report reads back with a header | spark.read.csv("out/sales_report", header=True, inferSchema=True).count() == 4
includes | 5. the report is shown | |  month|region|orders|units|revenue|
