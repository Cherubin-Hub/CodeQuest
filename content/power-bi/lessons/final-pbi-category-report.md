---
title: Final Challenge: Category Report
kind: mastery
xp: 25
gems: 5
---
=== theory
Build the measures behind a category report page: a table visual with each category's sales, margin, share of total and rank, sorted by rank.

Everything you need: `SUM`, `DIVIDE`, `CALCULATE` with `REMOVEFILTERS`, `RANKX` with `ALL`, and a `SUMMARIZECOLUMNS` query with `ORDER BY`.
=== task
Create:
1. `Total Sales`, `Total Cost` and `Gross Margin %` (= (sales - cost) / sales).
2. `Share of Total` = sales / sales with all `Product` filters removed.
3. `Category Rank` = rank of `[Total Sales]` among `ALL(Product[Category])`.
4. A query grouped by `Product[Category]` with `"Sales"`, `"Margin"`, `"Share"` and `"Rank"`, ordered by `[Rank]`.
=== hint
Rank and share both need to ignore the category filter, in different ways: `ALL(Product[Category])` as RANKX's table, `REMOVEFILTERS(Product)` inside CALCULATE.
=== starter
// Category report measures

// Query
=== solution
Total Sales = SUM(Sales[Amount])
Total Cost = SUM(Sales[Cost])
Gross Margin % = DIVIDE([Total Sales] - [Total Cost], [Total Sales])
Share of Total = DIVIDE([Total Sales], CALCULATE([Total Sales], REMOVEFILTERS(Product)))
Category Rank = RANKX(ALL(Product[Category]), [Total Sales])

EVALUATE
SUMMARIZECOLUMNS(
    Product[Category],
    "Sales", [Total Sales],
    "Margin", [Gross Margin %],
    "Share", [Share of Total],
    "Rank", [Category Rank]
)
ORDER BY [Rank]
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
expr | Clothing's margin is 60% | $near($measure("Gross Margin %", {"Product[Category]": "Clothing"}), 0.6)
expr | Clothing ranks 2nd | $measure("Category Rank", {"Product[Category]": "Clothing"}) === 2
expr | Accessories' share in 2024 is 280 / 4580 | $near($measure("Share of Total", {"Product[Category]": "Accessories", "'Date'[Year]": 2024}), 280 / 4580)
expr | The query is ordered Bikes, Clothing, Accessories | JSON.stringify($query(0).map(r => r["Category"])) === '["Bikes","Clothing","Accessories"]'
expr | Accessories' row shows margin 300 / 510 | $near($query(0)[2]["Margin"], 300 / 510)
