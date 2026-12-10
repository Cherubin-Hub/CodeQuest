---
title: Recap: The Column That Shows the Grand Total
kind: mastery
xp: 25
gems: 5
---
=== theory
Here is a classic mistake. Someone wants each product's sales stored on the `Product` table:

```
Product[Product Sales] = SUM(Sales[Amount])
```

Every row shows **9540**, the grand total. Why? A calculated column has a **row context**, but a row context is **not a filter**. `SUM` only looks at the **filter context**, and in a calculated column the filter context is empty, so `SUM` sees all of `Sales`.

The fix is **context transition**: `CALCULATE` turns the current row into a filter. Inside it, `Product = "Helmet"` (the current row) filters `Sales` through the relationship:

```
Product[Product Sales] = CALCULATE(SUM(Sales[Amount]))
```

Referring to a measure does the same, because every measure reference is wrapped in an implicit `CALCULATE`:

```
Product[Product Sales] = [Total Sales]
```
=== task
`Product[Product Sales]` currently shows the grand total on every row. Fix it so each product shows its own sales (use `CALCULATE` or the `[Total Sales]` measure). Then add the column `Product[Order Lines]` that counts the product's `Sales` rows the same way, with `CALCULATE(COUNTROWS(Sales))`.
=== hint
`Product[Order Lines] = CALCULATE(COUNTROWS(Sales))`
=== starter
Total Sales = SUM(Sales[Amount])

Product[Product Sales] = SUM(Sales[Amount])
=== solution
Total Sales = SUM(Sales[Amount])

Product[Product Sales] = [Total Sales]
Product[Order Lines] = CALCULATE(COUNTROWS(Sales))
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
expr | Product Sales per product: 4800, 3600, 360, 150, 450, 180 | JSON.stringify($column("Product[Product Sales]")) === "[4800,3600,360,150,450,180]"
expr | Order Lines per product: 3, 3, 3, 2, 3, 2 | JSON.stringify($column("Product[Order Lines]")) === "[3,3,3,2,3,2]"
expr | Total Sales is still 9540 | $measure("Total Sales") === 9540
