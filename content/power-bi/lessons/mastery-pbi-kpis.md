---
title: Challenge: A KPI Measure Set
kind: mastery
xp: 25
gems: 5
---
=== theory
A report's KPI cards usually sit on a small, consistent **measure set**: base measures that aggregate columns, and derived measures that combine them. Build derived measures from base measures, never by repeating formulas, and use `DIVIDE` for every ratio.

```
Base:     Total Sales, Total Cost, Units, Order Count
Derived:  Gross Profit, Gross Margin %, Avg Unit Price, Avg Order Value
```

Finally, check the set in a query, the way a matrix visual would show it.
=== task
Create the measures `Total Sales`, `Total Cost`, `Units` (sum of quantity), `Order Count`, `Gross Profit`, `Gross Margin %` (profit / sales), `Avg Unit Price` (sales / units) and `Avg Order Value` (sales / orders).

Then write a query grouped by `'Date'[Year]` with the columns `"Sales"`, `"Margin"` (Gross Margin %) and `"Orders"`.
=== hint
Derived measures should reference base measures, e.g. `Gross Margin % = DIVIDE([Gross Profit], [Total Sales])`.
=== starter
// Base measures

// Derived measures

// Query by year
=== solution
Total Sales = SUM(Sales[Amount])
Total Cost = SUM(Sales[Cost])
Units = SUM(Sales[Quantity])
Order Count = COUNTROWS(Sales)

Gross Profit = [Total Sales] - [Total Cost]
Gross Margin % = DIVIDE([Gross Profit], [Total Sales])
Avg Unit Price = DIVIDE([Total Sales], [Units])
Avg Order Value = DIVIDE([Total Sales], [Order Count])

EVALUATE
SUMMARIZECOLUMNS(
    'Date'[Year],
    "Sales", [Total Sales],
    "Margin", [Gross Margin %],
    "Orders", [Order Count]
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
expr | Gross Profit is 4278 | $measure("Gross Profit") === 4278
expr | Gross Margin % for 2023 is 2173 / 4960 | $near($measure("Gross Margin %", {"'Date'[Year]": 2023}), 2173 / 4960)
expr | Avg Unit Price is 9540 / 47 | $near($measure("Avg Unit Price"), 9540 / 47)
expr | Avg Order Value for Bikes is 1400 | $measure("Avg Order Value", {"Product[Category]": "Bikes"}) === 1400
expr | The query has a row per year: 2023 (4960, 8 orders) and 2024 (4580) | $query(0).length === 2 && $query(0)[0]["Year"] === 2023 && $query(0)[0]["Sales"] === 4960 && $query(0)[0]["Orders"] === 8 && $query(0)[1]["Sales"] === 4580
