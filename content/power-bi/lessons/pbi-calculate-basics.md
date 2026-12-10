---
title: CALCULATE
kind: theory_practice
xp: 10
---
=== theory
`CALCULATE(expression, filter1, filter2, ...)` is the most important function in DAX. It evaluates the expression in a **modified filter context**.

```
Bike Sales = CALCULATE([Total Sales], Product[Category] = "Bikes")
```

How the filters work:

- A condition such as `Product[Category] = "Bikes"` is a **filter on that column**. It **replaces** any existing filter on `Product[Category]`. So in a matrix row for "Clothing", `Bike Sales` still shows the bike total: the row's category filter was overwritten.
- Filters on **other** columns stay. In a row for `Customer[Country] = "UK"`, `Bike Sales` shows UK bike sales.
- Several filter arguments are combined with AND.

Behind the scenes `Product[Category] = "Bikes"` is shorthand for `FILTER(ALL(Product[Category]), Product[Category] = "Bikes")`: a table of allowed values for that column.
=== task
`Total Sales` exists. Create:
1. `Bike Sales` = Total Sales for the category `"Bikes"`.
2. `UK Sales` = Total Sales for the country `"UK"`.
3. `UK Bike Sales` = Total Sales with both filters in one `CALCULATE`.
=== hint
`CALCULATE([Total Sales], Product[Category] = "Bikes", Customer[Country] = "UK")`
=== starter
Total Sales = SUM(Sales[Amount])

// Bike Sales, UK Sales, UK Bike Sales
=== solution
Total Sales = SUM(Sales[Amount])

Bike Sales = CALCULATE([Total Sales], Product[Category] = "Bikes")
UK Sales = CALCULATE([Total Sales], Customer[Country] = "UK")
UK Bike Sales = CALCULATE([Total Sales], Product[Category] = "Bikes", Customer[Country] = "UK")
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
expr | Bike Sales is 8400 | $measure("Bike Sales") === 8400
expr | Bike Sales overwrites a Clothing filter (still 8400) | $measure("Bike Sales", {"Product[Category]": "Clothing"}) === 8400
expr | Bike Sales keeps other filters: UK = 2100 | $measure("Bike Sales", {"Customer[Country]": "UK"}) === 2100
expr | UK Sales in 2023 is 1190 | $measure("UK Sales", {"'Date'[Year]": 2023}) === 1190
expr | UK Bike Sales is 2100 | $measure("UK Bike Sales") === 2100
