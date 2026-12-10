---
title: SUM, AVERAGE, MIN and MAX
kind: theory_practice
xp: 10
---
=== theory
The basic aggregation functions take **one column** and look at the values visible in the filter context:

| Function | Returns |
| --- | --- |
| `SUM(Sales[Amount])` | the total |
| `AVERAGE(Sales[Amount])` | the arithmetic mean of the non-blank values |
| `MIN(Sales[Unit Price])` | the smallest value |
| `MAX(Sales[Amount])` | the largest value |

They ignore BLANK values, and they return BLANK when no rows are visible (an empty cell in a visual).

Note what `AVERAGE(Sales[Amount])` means here: the average **order line**, because each `Sales` row is one line. "Average per customer" or "average per month" needs other tools (iterators), which come later.
=== task
Create:
1. `Units` = sum of `Sales[Quantity]`.
2. `Avg Line Amount` = average of `Sales[Amount]`.
3. `Largest Line` = maximum of `Sales[Amount]`.
4. `Lowest Unit Price` = minimum of `Sales[Unit Price]`.
=== hint
Each one is a single function around one column.
=== starter
// Four aggregation measures
=== solution
Units = SUM(Sales[Quantity])
Avg Line Amount = AVERAGE(Sales[Amount])
Largest Line = MAX(Sales[Amount])
Lowest Unit Price = MIN(Sales[Unit Price])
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
expr | Units is 47 | $measure("Units") === 47
expr | Avg Line Amount is 596.25 | $measure("Avg Line Amount") === 596.25
expr | Avg Line Amount for Clothing is 126 | $measure("Avg Line Amount", {"Product[Category]": "Clothing"}) === 126
expr | Largest Line is 2400 overall and 200 for Clothing | $measure("Largest Line") === 2400 && $measure("Largest Line", {"Product[Category]": "Clothing"}) === 200
expr | Lowest Unit Price is 10 | $measure("Lowest Unit Price") === 10
