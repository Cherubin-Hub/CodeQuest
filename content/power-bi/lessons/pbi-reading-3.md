---
title: Reading Time Intelligence
kind: theory_practice
xp: 10
---
=== theory
Time-intelligence bugs often only show up at month level:

- Time functions should receive the **date table's** column (`'Date'[Date]`). Using the fact table's date column (`Sales[OrderDate]`) doesn't trigger the date-table behaviour, so the month filter from the visual stays active and "YTD" collapses to the current month.
- Check the **interval**: "prior year" means `-1, YEAR`, not `-1, MONTH`.
- Check the **denominator** of growth rates: YoY % divides the change by the *previous* period.
=== task
Fix the measures so that:
1. `Sales YTD` uses `'Date'[Date]` in `DATESYTD`.
2. `Sales PY` shifts by one **year**.
3. `YoY %` divides the change by `[Sales PY]`.

The query at the bottom is correct; use it to check your fixes.
=== hint
Compare the query output before and after each change.
=== starter
Total Sales = SUM(Sales[Amount])

Sales YTD = CALCULATE([Total Sales], DATESYTD(Sales[OrderDate]))

Sales PY = CALCULATE([Total Sales], DATEADD('Date'[Date], -1, MONTH))

YoY % = DIVIDE([Total Sales] - [Sales PY], [Total Sales])

EVALUATE
SUMMARIZECOLUMNS('Date'[Year], "Sales", [Total Sales], "PY", [Sales PY], "YoY", [YoY %])
=== solution
Total Sales = SUM(Sales[Amount])

Sales YTD = CALCULATE([Total Sales], DATESYTD('Date'[Date]))

Sales PY = CALCULATE([Total Sales], DATEADD('Date'[Date], -1, YEAR))

YoY % = DIVIDE([Total Sales] - [Sales PY], [Sales PY])

EVALUATE
SUMMARIZECOLUMNS('Date'[Year], "Sales", [Total Sales], "PY", [Sales PY], "YoY", [YoY %])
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
expr | Sales YTD in March 2024 is 3200 | $measure("Sales YTD", {"'Date'[Year Month]": "2024-03"}) === 3200
expr | Sales PY for 2024 is 4960 | $measure("Sales PY", {"'Date'[Year]": 2024}) === 4960
expr | YoY % for 2024 is about -7.7% | $near($measure("YoY %", {"'Date'[Year]": 2024}), (4580 - 4960) / 4960)
expr | The query's 2024 row shows PY 4960 | $query(0).some(r => r["Year"] === 2024 && r["PY"] === 4960)
