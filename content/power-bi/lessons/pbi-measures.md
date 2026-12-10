---
title: Measures and Filter Context
kind: theory_practice
xp: 10
---
=== theory
A **measure** is not stored. It is calculated on demand, once for every cell of a visual, using that cell's **filter context**: the set of filters coming from rows, columns, slicers and other visuals.

```
Total Profit = SUM(Sales[Profit])
```

In a matrix with years on rows, the 2023 cell evaluates `SUM(Sales[Profit])` with `'Date'[Year] = 2023` applied, and the grand total evaluates it with no filter at all. One formula, many results.

Rules of thumb:

- **Calculated column**: a value per row that you want to filter or group by. Computed at refresh, stored.
- **Measure**: an aggregated number that must react to filters (totals, averages, ratios). Computed at query time, not stored.

Ratios must always be measures: the margin of a whole category is *total profit / total sales*, not the sum or average of each row's margin.
=== task
1. Add the column `Sales[Profit]` (amount minus cost).
2. Add the measure `Total Profit`, the sum of that column.
3. Add the measure `Total Sales`, the sum of `Sales[Amount]`.
=== hint
Columns use the `Table[Column] = ...` form; measures use `Name = ...`.
=== starter
// 1. Column

// 2. and 3. Measures
=== solution
Sales[Profit] = Sales[Amount] - Sales[Cost]
Total Profit = SUM(Sales[Profit])
Total Sales = SUM(Sales[Amount])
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
expr | Sales[Profit] is a column | $isColumn("Sales[Profit]")
expr | Total Profit is a measure worth 4278 | $isMeasure("Total Profit") && $measure("Total Profit") === 4278
expr | Total Profit for Bikes is 3600 | $measure("Total Profit", {"Product[Category]": "Bikes"}) === 3600
expr | Total Profit for 2024 is 2105 | $measure("Total Profit", {"'Date'[Year]": 2024}) === 2105
expr | Total Sales is 9540 | $measure("Total Sales") === 9540
