---
title: What Is Power BI?
kind: theory_practice
xp: 10
---
=== theory
**Power BI** is Microsoft's business-intelligence tool. A Power BI file (`.pbix`) has three layers:

1. **Power Query** gets and cleans data. You connect to Excel files, databases or web APIs, then apply steps such as *remove columns*, *change type* or *merge queries*. Power Query records these steps in a language called **M**. Power Query only shapes data; it does not calculate totals for visuals.
2. **The data model** holds the loaded tables, the **relationships** between them, and the calculations you write in **DAX** (Data Analysis Expressions).
3. **The report** is the canvas of visuals (charts, tables, cards, slicers). Every visual asks the model a question, and DAX measures supply the numbers.

This course is about layer 2. Your editor is `model.dax`, and it holds definitions written the way Power BI Desktop shows them. The lesson's data model (see the **Tables** tab) has a `Sales` table plus `Product`, `Customer` and `Date` tables.

The most important DAX object is a **measure**: a named calculation that is evaluated again for every cell of every visual.

```
Total Sales = SUM(Sales[Amount])
```

- `Total Sales` is the measure name (spaces are allowed).
- `Sales[Amount]` means *the Amount column of the Sales table*.
- `SUM` adds up the values of that column that are visible in the current filter.

When you click **Run**, the console lists each measure with its grand-total value.
=== task
Create a measure named `Total Sales` that adds up the `Amount` column of the `Sales` table.
=== hint
Write `Total Sales = SUM(Sales[Amount])` on its own line.
=== starter
// Write your first measure below.
// Format:  Measure Name = EXPRESSION
=== solution
Total Sales = SUM(Sales[Amount])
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
expr | Defines a measure named Total Sales | $isMeasure("Total Sales")
expr | Total Sales is 9540 for the whole model | $measure("Total Sales") === 9540
expr | Total Sales responds to filters (Bikes = 8400) | $measure("Total Sales", {"Product[Category]": "Bikes"}) === 8400
