---
title: Final Challenge: Monthly Trend Page
kind: mastery
xp: 25
gems: 5
---
=== theory
A monthly trend page shows, for each month of the selected year: sales, the running year-to-date total and the change versus the previous month, plus a card with the best month.

"Best month" is an iterator over the months: `MAXX(VALUES('Date'[Year Month]), [Total Sales])`.

In the query, filter the year with a filter table, like a slicer. Months without sales still appear if any measure (YTD) has a value.
=== task
Create:
1. `Total Sales`, `Sales YTD` (`TOTALYTD`) and `Sales PM` (`PREVIOUSMONTH`).
2. `MoM %` = (sales - Sales PM) / Sales PM, with `DIVIDE`.
3. `Best Month Sales` = the highest monthly sales among `VALUES('Date'[Year Month])`.
4. A query grouped by `'Date'[Year Month]`, filtered to 2024 with `FILTER(ALL('Date'[Year]), 'Date'[Year] = 2024)`, with `"Sales"`, `"YTD"` and `"MoM"`.
=== hint
The query has 12 rows: one per month of 2024.
=== starter
// Trend measures

// Query for 2024
=== solution
Total Sales = SUM(Sales[Amount])
Sales YTD = TOTALYTD([Total Sales], 'Date'[Date])
Sales PM = CALCULATE([Total Sales], PREVIOUSMONTH('Date'[Date]))
MoM % = DIVIDE([Total Sales] - [Sales PM], [Sales PM])
Best Month Sales = MAXX(VALUES('Date'[Year Month]), [Total Sales])

EVALUATE
SUMMARIZECOLUMNS(
    'Date'[Year Month],
    FILTER(ALL('Date'[Year]), 'Date'[Year] = 2024),
    "Sales", [Total Sales],
    "YTD", [Sales YTD],
    "MoM", [MoM %]
)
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
expr | Best Month Sales is 2400 overall and 1800 in 2024 | $measure("Best Month Sales") === 2400 && $measure("Best Month Sales", {"'Date'[Year]": 2024}) === 1800
expr | MoM % in March 2024 is (1300 - 100) / 100 = 12 | $measure("MoM %", {"'Date'[Year Month]": "2024-03"}) === 12
expr | The query has 12 months | $query(0).length === 12
expr | April 2024 has no sales but YTD 3200 | $query(0).some(r => r["Year Month"] === "2024-04" && r["Sales"] === null && r["YTD"] === 3200)
