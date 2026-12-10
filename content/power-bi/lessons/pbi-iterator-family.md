---
title: AVERAGEX, MAXX, COUNTX and FILTER
kind: theory_practice
xp: 10
---
=== theory
Every aggregation has an iterator twin: `AVERAGEX`, `MINX`, `MAXX`, `COUNTX`. They all take a table and a per-row expression.

```
Biggest Line = MAXX(Sales, Sales[Quantity] * Sales[Unit Price])
```

The table argument can be any table expression. **`FILTER(table, condition)`** is itself an iterator that returns only the rows where the condition is TRUE:

```
Bulk Orders = COUNTROWS(FILTER(Sales, Sales[Quantity] >= 3))
```

`FILTER` keeps the current filter context (it starts from the visible rows) and then tests each row in its own row context. Combine it with any aggregator: `SUMX(FILTER(Sales, ...), Sales[Amount])`.
=== task
Create:
1. `Avg Units per Line` = AVERAGEX over `Sales` of `Sales[Quantity]`.
2. `Biggest Line` = MAXX over `Sales` of quantity times unit price.
3. `Bulk Orders` = number of `Sales` rows with a quantity of 3 or more (`COUNTROWS(FILTER(...))`).
4. `Bulk Sales` = SUMX of `Sales[Amount]` over the same filtered rows.
=== hint
`SUMX(FILTER(Sales, Sales[Quantity] >= 3), Sales[Amount])`
=== starter
// Avg Units per Line, Biggest Line, Bulk Orders, Bulk Sales
=== solution
Avg Units per Line = AVERAGEX(Sales, Sales[Quantity])
Biggest Line = MAXX(Sales, Sales[Quantity] * Sales[Unit Price])
Bulk Orders = COUNTROWS(FILTER(Sales, Sales[Quantity] >= 3))
Bulk Sales = SUMX(FILTER(Sales, Sales[Quantity] >= 3), Sales[Amount])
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
expr | Avg Units per Line is 2.9375 | $measure("Avg Units per Line") === 2.9375
expr | Biggest Line is 2400 | $measure("Biggest Line") === 2400
expr | Bulk Orders is 7 overall and 4 in 2024 | $measure("Bulk Orders") === 7 && $measure("Bulk Orders", {"'Date'[Year]": 2024}) === 4
expr | Bulk Sales is 860 | $measure("Bulk Sales") === 860
code | Uses FILTER | /FILTER\s*\(\s*Sales\s*,/
