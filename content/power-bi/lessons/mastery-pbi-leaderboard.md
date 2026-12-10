---
title: Challenge: Customer Leaderboard
kind: mastery
xp: 25
gems: 5
---
=== theory
A rank only makes sense for a single item. At the total row of a visual there is no single customer, and `RANKX` would return 1, which is misleading. Guard it with `HASONEVALUE`:

```
Customer Rank =
    IF(
        HASONEVALUE(Customer[Customer]),
        RANKX(ALL(Customer[Customer]), [Total Sales])
    )
```

Without an else branch, `IF` returns BLANK at the total.

Combine this with a calculated table for a fixed "top customers" list, and a query for the full leaderboard.
=== task
`Total Sales` exists. Create:
1. `Customer Rank` with the `HASONEVALUE` guard.
2. The calculated table `Top Customers` = the top 2 rows of `ADDCOLUMNS(VALUES(Customer[Customer]), "Sales", [Total Sales])` by `[Sales]`.
3. A query grouped by `Customer[Customer]` with `"Sales"` and `"Rank"`, ordered by `[Rank]`.
=== hint
`Top Customers = TOPN(2, ADDCOLUMNS(VALUES(Customer[Customer]), "Sales", [Total Sales]), [Sales])`
=== starter
Total Sales = SUM(Sales[Amount])

// Customer Rank

// Top Customers (calculated table)

// Leaderboard query
=== solution
Total Sales = SUM(Sales[Amount])

Customer Rank =
    IF(
        HASONEVALUE(Customer[Customer]),
        RANKX(ALL(Customer[Customer]), [Total Sales])
    )

Top Customers = TOPN(2, ADDCOLUMNS(VALUES(Customer[Customer]), "Sales", [Total Sales]), [Sales])

EVALUATE
SUMMARIZECOLUMNS(Customer[Customer], "Sales", [Total Sales], "Rank", [Customer Rank])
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
expr | Dev ranks 3rd | $measure("Customer Rank", {"Customer[Customer]": "Dev"}) === 3
expr | The total has no rank (BLANK) | $measure("Customer Rank") === null
expr | Top Customers holds Ben and Ana | $isTable("Top Customers") && $table("Top Customers").length === 2 && $table("Top Customers").every(r => r["Customer"] === "Ben" || r["Customer"] === "Ana")
expr | The leaderboard goes Ben, Ana, Dev, Chloe | JSON.stringify($query(0).map(r => r["Customer"])) === '["Ben","Ana","Dev","Chloe"]'
