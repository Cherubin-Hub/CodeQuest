---
title: VALUES, HASONEVALUE and SELECTEDVALUE
kind: theory_practice
xp: 10
---
=== theory
Measures can inspect the filter context:

- `VALUES(Product[Category])` returns a one-column table of the categories visible right now. `COUNTROWS(VALUES(...))` tells you how many there are.
- `HASONEVALUE(Product[Category])` is TRUE when exactly one category is visible (for example in a matrix row), FALSE in totals or multi-selections.
- `SELECTEDVALUE(Product[Category], "All")` returns the single visible value, or the alternate value (`"All"`) otherwise. It is short for `IF(HASONEVALUE(col), VALUES(col), "All")`.
- `ISFILTERED(Product[Category])` is TRUE when that column is filtered directly.

These are the building blocks of dynamic titles and of measures that behave differently at the total level:

```
Report Title = "Sales for " & SELECTEDVALUE(Product[Category], "all categories")
```
=== task
Create:
1. `Category Count` = number of visible categories (`COUNTROWS(VALUES(Product[Category]))`).
2. `Selected Category` = the selected category, or `"All categories"`.
3. `Report Title` = `"Sales for "` followed by `[Selected Category]`.
=== hint
Join text with `&`.
=== starter
// Category Count, Selected Category, Report Title
=== solution
Category Count = COUNTROWS(VALUES(Product[Category]))
Selected Category = SELECTEDVALUE(Product[Category], "All categories")
Report Title = "Sales for " & [Selected Category]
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
expr | Category Count is 3 overall | $measure("Category Count") === 3
expr | Black products span 3 categories, red ones 2 | $measure("Category Count", {"Product[Color]": "Black"}) === 3 && $measure("Category Count", {"Product[Color]": "Red"}) === 2
expr | Selected Category is Bikes when Bikes is filtered | $measure("Selected Category", {"Product[Category]": "Bikes"}) === "Bikes"
expr | Selected Category falls back with two categories selected | $measure("Selected Category", {"Product[Category]": ["Bikes", "Clothing"]}) === "All categories"
expr | Report Title reads "Sales for Clothing" | $measure("Report Title", {"Product[Category]": "Clothing"}) === "Sales for Clothing"
