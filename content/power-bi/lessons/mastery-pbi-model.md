---
title: Challenge: Wiring the Star Schema
kind: mastery
xp: 25
gems: 5
---
=== theory
`RELATED` walks from the many side to the one side. The opposite direction is `RELATEDTABLE(table)`: from a dimension row it returns the **related rows** of the fact table, so you can count or sum them:

```
Product[Order Lines] = COUNTROWS(RELATEDTABLE(Sales))
```

On the "Helmet" row, `RELATEDTABLE(Sales)` is the three sales rows of helmets.

`DISTINCTCOUNT(column)` counts the different values in a column. Counting distinct keys in the **fact** table answers questions that dimension counts cannot, because the fact table *is* filtered by every dimension:

```
Customers With Orders = DISTINCTCOUNT(Sales[CustomerKey])
```
=== task
1. `Sales[Line Cost]` = `Sales[Quantity]` times the related `Product[Unit Cost]`.
2. `Customer[Order Lines]` = the number of related `Sales` rows.
3. `Customer[Lifetime Sales]` = the sum of `Sales[Amount]` over the related rows (use `SUMX(RELATEDTABLE(Sales), Sales[Amount])`).
4. Measure `Customers With Orders` = distinct count of `Sales[CustomerKey]`.
=== hint
`SUMX(table, expression)` evaluates the expression for each row of the table and adds the results; you'll study it properly soon.
=== starter
// 1. Sales[Line Cost]

// 2. Customer[Order Lines]

// 3. Customer[Lifetime Sales]

// 4. Customers With Orders
=== solution
Sales[Line Cost] = Sales[Quantity] * RELATED(Product[Unit Cost])
Customer[Order Lines] = COUNTROWS(RELATEDTABLE(Sales))
Customer[Lifetime Sales] = SUMX(RELATEDTABLE(Sales), Sales[Amount])
Customers With Orders = DISTINCTCOUNT(Sales[CustomerKey])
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
expr | Line Cost of order 2 is 2 x 25 = 50 | $column("Sales[Line Cost]")[1] === 50
expr | Line Cost adds up to 5262 | $column("Sales[Line Cost]").reduce((a, b) => a + b, 0) === 5262
expr | Order Lines per customer are 5, 4, 4, 3 | JSON.stringify($column("Customer[Order Lines]")) === "[5,4,4,3]"
expr | Lifetime Sales per customer are 3320, 3530, 1280, 1410 | JSON.stringify($column("Customer[Lifetime Sales]")) === "[3320,3530,1280,1410]"
expr | Only 3 customers bought Clothing | $measure("Customers With Orders", {"Product[Category]": "Clothing"}) === 3
