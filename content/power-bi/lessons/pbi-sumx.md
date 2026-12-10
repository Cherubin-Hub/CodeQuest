---
title: Iterators: SUMX
kind: theory_practice
xp: 10
---
=== theory
`SUM` can only add up an existing column. When the value you need must be computed **per row first**, use an **iterator**:

```
Revenue = SUMX(Sales, Sales[Quantity] * Sales[Unit Price])
```

`SUMX(table, expression)`:

1. evaluates the table (here: the `Sales` rows visible in the filter context),
2. walks it row by row, creating a **row context** for each row,
3. evaluates the expression for that row (quantity times price of *this* line),
4. adds up the results.

It's like a calculated column that is never stored: the multiplication happens at query time, then the sum respects every filter. Inside the row context you can also use `RELATED` to fetch dimension values:

```
Standard Cost = SUMX(Sales, Sales[Quantity] * RELATED(Product[Unit Cost]))
```

`SUM(Sales[Amount])` is actually shorthand for `SUMX(Sales, Sales[Amount])`.
=== task
Create:
1. `Revenue` = SUMX over `Sales` of quantity times unit price.
2. `Standard Cost` = SUMX over `Sales` of quantity times the related `Product[Unit Cost]`.
3. `Standard Profit` = `[Revenue] - [Standard Cost]`.
=== hint
Both iterators take `Sales` as their first argument.
=== starter
// Revenue, Standard Cost, Standard Profit
=== solution
Revenue = SUMX(Sales, Sales[Quantity] * Sales[Unit Price])
Standard Cost = SUMX(Sales, Sales[Quantity] * RELATED(Product[Unit Cost]))
Standard Profit = [Revenue] - [Standard Cost]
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
expr | Revenue is 9540 | $measure("Revenue") === 9540
expr | Revenue for Bikes is 8400 | $measure("Revenue", {"Product[Category]": "Bikes"}) === 8400
expr | Standard Cost is 5262 | $measure("Standard Cost") === 5262
expr | Standard Profit for 2024 is 2105 | $measure("Standard Profit", {"'Date'[Year]": 2024}) === 2105
code | Uses SUMX | /SUMX\s*\(\s*Sales\s*,/
