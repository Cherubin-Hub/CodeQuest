---
title: Reading Columns and Iterators
kind: theory_practice
xp: 10
---
=== theory
The second set of bugs is about **row context vs filter context**:

- A calculated column that uses `SUM` without `CALCULATE` returns the grand total on every row.
- An iterator over a dimension (`MAXX(VALUES(Customer[Customer]), ...)`) needs **context transition** for its inner aggregation, otherwise every row sees the same total.
- `AVERAGE(Sales[Unit Price])` is a simple average of line prices. A real average selling price must be **weighted** by quantity: total sales divided by total units.
=== task
Fix the three definitions:
1. `Product[Units Sold]` must show each product's own units (use `CALCULATE(SUM(Sales[Quantity]))`).
2. `Avg Selling Price` must be total sales divided by total units, with `DIVIDE`.
3. `Top Customer Sales` must return the best single customer's sales (use `[Total Sales]` inside `MAXX`).
=== hint
The two measures and the column each need a one-line change.
=== starter
Total Sales = SUM(Sales[Amount])

Product[Units Sold] = SUM(Sales[Quantity])

Avg Selling Price = AVERAGE(Sales[Unit Price])

Top Customer Sales = MAXX(VALUES(Customer[Customer]), SUM(Sales[Amount]))
=== solution
Total Sales = SUM(Sales[Amount])

Product[Units Sold] = CALCULATE(SUM(Sales[Quantity]))

Avg Selling Price = DIVIDE([Total Sales], SUM(Sales[Quantity]))

Top Customer Sales = MAXX(VALUES(Customer[Customer]), [Total Sales])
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
expr | Units Sold per product: 4, 4, 6, 15, 9, 9 | JSON.stringify($column("Product[Units Sold]")) === "[4,4,6,15,9,9]"
expr | Avg Selling Price is 9540 / 47 | $near($measure("Avg Selling Price"), 9540 / 47)
expr | Avg Selling Price for Accessories is 510 / 21 | $near($measure("Avg Selling Price", {"Product[Category]": "Accessories"}), 510 / 21)
expr | Top Customer Sales is 3530 | $measure("Top Customer Sales") === 3530
