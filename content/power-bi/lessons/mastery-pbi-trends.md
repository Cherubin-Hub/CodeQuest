---
title: Challenge: Monthly Trends
kind: mastery
xp: 25
gems: 5
---
=== theory
Monthly reports need three more patterns:

```
Sales PM = CALCULATE([Total Sales], PREVIOUSMONTH('Date'[Date]))
Sales LM = CALCULATE([Total Sales], DATEADD('Date'[Date], -1, MONTH))
Rolling 3M = CALCULATE([Total Sales], DATESINPERIOD('Date'[Date], MAX('Date'[Date]), -3, MONTH))
```

- `PREVIOUSMONTH` returns every date of the month before the first visible date.
- `DATEADD(..., -1, MONTH)` shifts the visible dates one month back (a full month maps to the full previous month).
- `DATESINPERIOD(dates, start, -3, MONTH)` returns the 3 months ending at `start`. `MAX('Date'[Date])` is the last visible day, evaluated in the outer filter context.
=== task
`Total Sales` exists. Create `Sales PM`, `Sales LM` and `Rolling 3M` as above, plus `MoM Change` = Total Sales minus Sales PM.
=== hint
All three time measures are `CALCULATE([Total Sales], <dates table>)`.
=== starter
Total Sales = SUM(Sales[Amount])

// Sales PM, Sales LM, Rolling 3M, MoM Change
=== solution
Total Sales = SUM(Sales[Amount])

Sales PM = CALCULATE([Total Sales], PREVIOUSMONTH('Date'[Date]))
Sales LM = CALCULATE([Total Sales], DATEADD('Date'[Date], -1, MONTH))
Rolling 3M = CALCULATE([Total Sales], DATESINPERIOD('Date'[Date], MAX('Date'[Date]), -3, MONTH))
MoM Change = [Total Sales] - [Sales PM]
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
expr | Sales PM in March 2024 is 100 (February) | $measure("Sales PM", {"'Date'[Year Month]": "2024-03"}) === 100
expr | Sales LM matches in March 2024 | $measure("Sales LM", {"'Date'[Year Month]": "2024-03"}) === 100
expr | MoM Change in March 2024 is 1200 | $measure("MoM Change", {"'Date'[Year Month]": "2024-03"}) === 1200
expr | Rolling 3M in March 2024 is 3200 | $measure("Rolling 3M", {"'Date'[Year Month]": "2024-03"}) === 3200
expr | Rolling 3M in March 2023 is 2270 | $measure("Rolling 3M", {"'Date'[Year Month]": "2023-03"}) === 2270
