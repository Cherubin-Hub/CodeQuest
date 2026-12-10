---
title: DAX Queries with DEFINE and ORDER BY
kind: theory_practice
xp: 10
---
=== theory
A full DAX query can define its own measures, just like DAX Studio or the DAX query view:

```
DEFINE
    MEASURE Sales[Units] = SUM(Sales[Quantity])
EVALUATE
SUMMARIZECOLUMNS(
    Customer[Country],
    Product[Category],
    "Units", [Units]
)
ORDER BY Customer[Country], [Units] DESC
```

- `DEFINE MEASURE Table[Name] = ...` creates a **query-scoped** measure: it exists only while the query runs. It's a great way to try a formula before adding it to the model.
- `SUMMARIZECOLUMNS(group columns..., filter tables..., "Name", expression, ...)` groups by columns from any related tables and drops rows where every expression is BLANK.
- A **filter table** argument restricts the whole query, like a slicer: `FILTER(ALL('Date'[Year]), 'Date'[Year] = 2024)`.
- `ORDER BY` accepts several columns, each with `ASC` or `DESC`.
=== task
Model measure `Total Sales` exists. Write two queries:
1. Define the query measure `Sales[Units]` (sum of quantity) and return units by `Customer[Country]` and `Product[Category]` (column `"Units"`), ordered by `Customer[Country]` then `[Units]` descending.
2. Return `"Sales 2024"` (= `[Total Sales]`) by `Product[Category]`, filtered to 2024 with `FILTER(ALL('Date'[Year]), 'Date'[Year] = 2024)`, ordered by `[Sales 2024]` descending.
=== hint
The second query doesn't need DEFINE. The filter table goes right after `Product[Category]`.
=== starter
Total Sales = SUM(Sales[Amount])

// Query 1: DEFINE MEASURE ... EVALUATE ... ORDER BY ...

// Query 2: 2024 sales by category
=== solution
Total Sales = SUM(Sales[Amount])

DEFINE
    MEASURE Sales[Units] = SUM(Sales[Quantity])
EVALUATE
SUMMARIZECOLUMNS(
    Customer[Country],
    Product[Category],
    "Units", [Units]
)
ORDER BY Customer[Country], [Units] DESC

EVALUATE
SUMMARIZECOLUMNS(
    Product[Category],
    FILTER(ALL('Date'[Year]), 'Date'[Year] = 2024),
    "Sales 2024", [Total Sales]
)
ORDER BY [Sales 2024] DESC
=== setup
TABLE Product
ProductKey:int | Product:text | Category:text | Color:text | Unit Cost:number
1 | Mountain Bike | Bikes | Red | 700
2 | Road Bike | Bikes | Black | 500
3 | Helmet | Accessories | Black | 25
4 | Bottle | Accessories | Blue | 4
5 | Jersey | Clothing | Red | 20
6 | Gloves | Clothing | Black | 8

TABLE Customer
CustomerKey:int | Customer:text | City:text | Country:text | Segment:text
1 | Ana | Manila | Philippines | Consumer
2 | Ben | Cebu | Philippines | Business
3 | Chloe | London | UK | Consumer
4 | Dev | Leeds | UK | Business

DATETABLE Date 2023-01-01 2024-12-31

TABLE Sales
OrderID:int | OrderDate:date | ProductKey:int | CustomerKey:int | Quantity:int | Unit Price:number | Amount:number | Cost:number
1 | 2023-01-15 | 1 | 1 | 1 | 1200 | 1200 | 700
2 | 2023-02-10 | 3 | 1 | 2 | 60 | 120 | 50
3 | 2023-02-20 | 2 | 3 | 1 | 900 | 900 | 500
4 | 2023-03-05 | 4 | 2 | 5 | 10 | 50 | 20
5 | 2023-04-12 | 5 | 4 | 3 | 50 | 150 | 60
6 | 2023-06-18 | 1 | 2 | 2 | 1200 | 2400 | 1400
7 | 2023-09-09 | 6 | 3 | 4 | 20 | 80 | 32
8 | 2023-11-25 | 3 | 4 | 1 | 60 | 60 | 25
9 | 2024-01-08 | 2 | 1 | 2 | 900 | 1800 | 1000
10 | 2024-02-14 | 4 | 3 | 10 | 10 | 100 | 40
11 | 2024-03-03 | 1 | 4 | 1 | 1200 | 1200 | 700
12 | 2024-03-21 | 5 | 1 | 2 | 50 | 100 | 40
13 | 2024-05-30 | 3 | 2 | 3 | 60 | 180 | 75
14 | 2024-07-04 | 6 | 1 | 5 | 20 | 100 | 40
15 | 2024-08-19 | 2 | 2 | 1 | 900 | 900 | 500
16 | 2024-10-31 | 5 | 3 | 4 | 50 | 200 | 80

RELATIONSHIP Sales[ProductKey] -> Product[ProductKey]
RELATIONSHIP Sales[CustomerKey] -> Customer[CustomerKey]
RELATIONSHIP Sales[OrderDate] -> Date[Date]
=== tests
expr | Query 1 has 6 rows | $query(0).length === 6
expr | Query 1 starts with Philippines / Accessories / 10 units | $query(0)[0]["Country"] === "Philippines" && $query(0)[0]["Category"] === "Accessories" && $query(0)[0]["Units"] === 10
expr | Query 1 lists Philippines Bikes (6 units) third | $query(0)[2]["Category"] === "Bikes" && $query(0)[2]["Units"] === 6
expr | Query 2 shows 2024: Bikes 3900, Clothing 400, Accessories 280 | JSON.stringify($query(1).map(r => r["Sales 2024"])) === "[3900,400,280]"
expr | Query measures stay out of the model | !$isMeasure("Units")
