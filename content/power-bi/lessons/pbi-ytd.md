---
title: Year-to-Date Totals
kind: theory_practice
xp: 10
---
=== theory
**Year-to-date** (YTD) sums everything from January 1 up to the last date in the current filter context.

```
Sales YTD = TOTALYTD([Total Sales], 'Date'[Date])
```

is shorthand for

```
Sales YTD = CALCULATE([Total Sales], DATESYTD('Date'[Date]))
```

`DATESYTD('Date'[Date])` looks at the dates visible in the current context (for example, March 2024), takes the last one (2024-03-31) and returns a table of all dates from 2024-01-01 to that day. `CALCULATE` then uses that table as a filter.

Because `'Date'` is marked as a date table, a filter on `'Date'[Date]` also removes the existing filters on the other `'Date'` columns (Year, Month...). Otherwise the "March" filter would still be active and YTD would just be March.

`TOTALQTD` / `DATESQTD` and `TOTALMTD` / `DATESMTD` work the same way for quarters and months.
=== task
`Total Sales` exists. Create:
1. `Sales YTD` with `TOTALYTD`.
2. `Sales YTD (Calc)` with `CALCULATE` and `DATESYTD`.
3. `Sales QTD` with `TOTALQTD`.
=== hint
Every time-intelligence function takes the date column `'Date'[Date]`.
=== starter
Total Sales = SUM(Sales[Amount])

// Sales YTD, Sales YTD (Calc), Sales QTD
=== solution
Total Sales = SUM(Sales[Amount])

Sales YTD = TOTALYTD([Total Sales], 'Date'[Date])
Sales YTD (Calc) = CALCULATE([Total Sales], DATESYTD('Date'[Date]))
Sales QTD = TOTALQTD([Total Sales], 'Date'[Date])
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
expr | YTD in March 2024 is 3200 | $measure("Sales YTD", {"'Date'[Year Month]": "2024-03"}) === 3200
expr | YTD in June 2023 is 4820 | $measure("Sales YTD", {"'Date'[Year Month]": "2023-06"}) === 4820
expr | YTD for the whole of 2023 is 4960 | $measure("Sales YTD", {"'Date'[Year]": 2023}) === 4960
expr | The CALCULATE version matches (2024-08: 4380) | $measure("Sales YTD (Calc)", {"'Date'[Year Month]": "2024-08"}) === 4380
expr | QTD in May 2024 is 180 | $measure("Sales QTD", {"'Date'[Year Month]": "2024-05"}) === 180
