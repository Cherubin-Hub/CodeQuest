---
title: DIVIDE and BLANK
kind: theory_practice
xp: 10
---
=== theory
**BLANK** is DAX's "no value". A measure returns BLANK when there is nothing to calculate, for example `SUM` over zero rows. Visuals hide rows whose measures are all BLANK, which is usually what you want.

BLANK behaves like 0 in addition (`BLANK + 5 = 5`) and like an empty string when joining text.

Division is where BLANK and zero cause trouble. The `/` operator returns *Infinity* or *NaN* when the denominator is 0. **`DIVIDE(numerator, denominator [, alternate])`** is safer: if the denominator is 0 or BLANK it returns BLANK (or the `alternate` you give).

```
Avg Order Value = DIVIDE([Total Sales], [Order Count])
Margin % = DIVIDE([Total Sales] - [Total Cost], [Total Sales])
```

Always prefer `DIVIDE` for ratios in measures. Check for BLANK with `ISBLANK(value)`, and produce one with `BLANK()`.
=== task
`Total Sales`, `Total Cost` and `Order Count` exist. Add:
1. `Avg Order Value` = Total Sales divided by Order Count, with `DIVIDE`.
2. `Margin %` = (Total Sales minus Total Cost) divided by Total Sales, with `DIVIDE`.
3. `Margin or Zero` = the same ratio, but returning `0` instead of BLANK when there are no sales (use the third argument of `DIVIDE`).
=== hint
`DIVIDE([Total Sales] - [Total Cost], [Total Sales], 0)`
=== starter
Total Sales = SUM(Sales[Amount])
Total Cost = SUM(Sales[Cost])
Order Count = COUNTROWS(Sales)

Avg Order Value = [Total Sales] / [Order Count]
=== solution
Total Sales = SUM(Sales[Amount])
Total Cost = SUM(Sales[Cost])
Order Count = COUNTROWS(Sales)

Avg Order Value = DIVIDE([Total Sales], [Order Count])
Margin % = DIVIDE([Total Sales] - [Total Cost], [Total Sales])
Margin or Zero = DIVIDE([Total Sales] - [Total Cost], [Total Sales], 0)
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
expr | Avg Order Value is 596.25 | $measure("Avg Order Value") === 596.25
expr | Margin % is about 0.4484 | $near($measure("Margin %"), 4278 / 9540)
expr | Margin % for May 2023 (no sales) is BLANK | $measure("Margin %", {"'Date'[Year Month]": "2023-05"}) === null
expr | Margin or Zero for May 2023 is 0 | $measure("Margin or Zero", {"'Date'[Year Month]": "2023-05"}) === 0
code | Uses DIVIDE for Avg Order Value | /Avg Order Value\s*=\s*DIVIDE\s*\(/
