---
title: DAX Syntax and Measure References
kind: theory_practice
xp: 10
---
=== theory
A few rules make DAX easy to read:

| You write | It means |
| --- | --- |
| `Sales[Cost]` | a **column**, always written `Table[Column]` |
| `'Date'[Year]` | quote table names that contain spaces or clash with function names |
| `[Total Sales]` | a **measure** (no table name in front) |
| `SUM( ... )` | a function call; arguments are separated by commas |
| `// note` or `-- note` | a comment |

Measures can use other measures. This keeps every number defined once:

```
Total Sales = SUM(Sales[Amount])
Total Cost  = SUM(Sales[Cost])
Gross Profit = [Total Sales] - [Total Cost]
```

If someone later changes how `Total Sales` works, `Gross Profit` follows automatically. Referring to a measure is the same as writing its formula wrapped in `CALCULATE`, which matters later when we meet **context transition**.

Arithmetic uses `+ - * /` and `^`. Text is joined with `&`. Text values go in double quotes: `"Bikes"`.
=== task
`Total Sales` is already there. Add:
1. `Total Cost`, the sum of `Sales[Cost]`.
2. `Gross Profit`, written as `[Total Sales] - [Total Cost]` (reuse the two measures, don't repeat the SUMs).
=== hint
Measure references use square brackets only: `[Total Cost]`.
=== starter
Total Sales = SUM(Sales[Amount])

// Add Total Cost and Gross Profit
=== solution
Total Sales = SUM(Sales[Amount])
Total Cost = SUM(Sales[Cost])
Gross Profit = [Total Sales] - [Total Cost]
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
expr | Total Cost is 5262 | $measure("Total Cost") === 5262
expr | Gross Profit is 4278 | $measure("Gross Profit") === 4278
expr | Gross Profit for 2023 is 2173 | $measure("Gross Profit", {"'Date'[Year]": 2023}) === 2173
code | Gross Profit reuses the two measures | /Gross Profit\s*=\s*\[Total Sales\]\s*-\s*\[Total Cost\]/
