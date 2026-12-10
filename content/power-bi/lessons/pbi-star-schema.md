---
title: Star Schemas
kind: theory_practice
xp: 10
---
=== theory
Good Power BI models follow a **star schema**:

- A **fact table** records events: one row per sale, with numbers (`Quantity`, `Amount`, `Cost`) and **keys** (`ProductKey`, `CustomerKey`, `OrderDate`). Our fact table is `Sales`.
- **Dimension tables** describe the things in those events: `Product` (name, category, color), `Customer` (city, country, segment) and `Date` (year, quarter, month). Each dimension has one row per key.

Drawn on the model view, the fact sits in the middle and the dimensions around it like the points of a star. You slice by dimension columns (*sales by Category*), and you aggregate fact columns (*sum of Amount*).

Why not one big flat table? Because a star schema keeps each description in one place, keeps the fact table narrow, and makes filters predictable.

`COUNTROWS(table)` counts the rows of a table that are visible in the current filter context:

```
Order Count = COUNTROWS(Sales)
```
=== task
Create three counting measures:
1. `Order Count` counts the rows of `Sales`.
2. `Product Count` counts the rows of `Product`.
3. `Customer Count` counts the rows of `Customer`.
=== hint
Each measure is `COUNTROWS(TableName)`.
=== starter
// Count the rows of the fact table and of two dimensions
=== solution
Order Count = COUNTROWS(Sales)
Product Count = COUNTROWS(Product)
Customer Count = COUNTROWS(Customer)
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
expr | Order Count is 16 | $measure("Order Count") === 16
expr | Product Count is 6 | $measure("Product Count") === 6
expr | Customer Count is 4 | $measure("Customer Count") === 4
expr | A Category filter reaches Sales: 6 bike orders | $measure("Order Count", {"Product[Category]": "Bikes"}) === 6
expr | ...and Product: 2 bikes | $measure("Product Count", {"Product[Category]": "Bikes"}) === 2
