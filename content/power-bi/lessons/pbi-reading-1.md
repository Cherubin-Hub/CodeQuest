---
title: Reading a Measure Set: Ratios and Totals
kind: theory_practice
xp: 10
---
=== theory
Inherited Power BI files often contain measures that *look* right in the grand total but break as soon as a user filters. When you read someone else's measures, ask for each one:

- Which **table** does each aggregation scan, and is that table filtered by the slicers people will use? (Dimensions are not filtered by other dimensions.)
- Which filters does each `CALCULATE` **remove**, and is that the right set? `ALL(Product[Category])` leaves the product-name filter in place.
- Does each column come from the right table? Summing a dimension column (one row per product) is not the same as summing the fact table.
=== task
The model below was handed over with three bugs. Fix them so that:
1. `Profit` subtracts the cost of the **sales** (`Sales[Cost]`), not the unit-cost list of the product table.
2. `Sales per Customer` divides by the number of customers **who bought** (`DISTINCTCOUNT(Sales[CustomerKey])`), so it works when filtering by category.
3. `% of All Sales` removes **all** product filters (`REMOVEFILTERS(Product)`), so it also works on a product row.
=== hint
Run the starter and try each measure mentally with a filter on Clothing or on the Helmet product.
=== starter
Total Sales = SUM(Sales[Amount])

Profit = SUM(Sales[Amount]) - SUM(Product[Unit Cost])

Sales per Customer = DIVIDE([Total Sales], COUNTROWS(Customer))

% of All Sales = DIVIDE([Total Sales], CALCULATE([Total Sales], ALL(Product[Category])))
=== solution
Total Sales = SUM(Sales[Amount])

Profit = SUM(Sales[Amount]) - SUM(Sales[Cost])

Sales per Customer = DIVIDE([Total Sales], DISTINCTCOUNT(Sales[CustomerKey]))

% of All Sales = DIVIDE([Total Sales], CALCULATE([Total Sales], REMOVEFILTERS(Product)))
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
expr | Profit is 4278 | $measure("Profit") === 4278
expr | Sales per Customer for Clothing is 630 / 3 = 210 | $measure("Sales per Customer", {"Product[Category]": "Clothing"}) === 210
expr | Sales per Customer overall is 2385 | $measure("Sales per Customer") === 2385
expr | % of All Sales on the Helmet row is 360 / 9540 | $near($measure("% of All Sales", {"Product[Product]": "Helmet"}), 360 / 9540)
