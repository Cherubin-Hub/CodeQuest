---
title: The Date Table
kind: theory_practice
xp: 10
---
=== theory
Time intelligence in DAX needs a proper **date table**:

- one row per day, with **no gaps**, covering whole years,
- a column of type *Date* with unique values (the key),
- related to the fact table's date column (`Sales[OrderDate] -> 'Date'[Date]`),
- **marked as a date table** (Table tools > Mark as date table), so filters on dates behave correctly.

You can build one in Power Query, or with DAX as a calculated table:

```
Calendar = CALENDAR(DATE(2024, 1, 1), DATE(2024, 12, 31))
Calendar[Year] = YEAR(Calendar[Date])
Calendar[Month] = FORMAT(Calendar[Date], "mmm")
```

`CALENDAR(start, end)` returns a single `Date` column with every day in between. Calculated columns then add the attributes you slice by: year, quarter, month name, month number (to sort month names correctly).

This lesson's model already has a marked `'Date'` table (columns `Date`, `Year`, `Quarter`, `Month Number`, `Month Name`, `Year Month`). You'll build a small one yourself to see how it works.
=== task
1. Create the calculated table `Calendar` covering every day of 2024.
2. Add columns `Calendar[Year]` (`YEAR`), `Calendar[Month]` (`FORMAT(..., "mmm")`, e.g. "Jan") and `Calendar[Quarter]` (`"Q" & QUARTER(Calendar[Date])`).
=== hint
`Calendar[Quarter] = "Q" & QUARTER(Calendar[Date])`
=== starter
// Calendar table for 2024

// Year, Month and Quarter columns
=== solution
Calendar = CALENDAR(DATE(2024, 1, 1), DATE(2024, 12, 31))
Calendar[Year] = YEAR(Calendar[Date])
Calendar[Month] = FORMAT(Calendar[Date], "mmm")
Calendar[Quarter] = "Q" & QUARTER(Calendar[Date])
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
expr | Calendar has 366 days (2024 is a leap year) | $isTable("Calendar") && $table("Calendar").length === 366
expr | Every row's Year is 2024 | $column("Calendar[Year]").every(y => y === 2024)
expr | Day 41 (Feb 10) is in "Feb" | $column("Calendar[Month]")[40] === "Feb"
expr | The last day is in Q4 | $column("Calendar[Quarter]")[365] === "Q4"
