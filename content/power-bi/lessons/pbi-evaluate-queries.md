---
title: Seeing Results with EVALUATE
kind: theory_practice
xp: 10
---
=== theory
In Power BI Desktop you check a measure by dropping it into a table visual. Behind the scenes the visual sends a **DAX query** to the model. You can write those queries yourself (tools like DAX Studio and the DAX query view do exactly this):

```
EVALUATE
SUMMARIZECOLUMNS(
    Product[Category],
    "Total Sales", [Total Sales]
)
ORDER BY [Total Sales] DESC
```

- `EVALUATE` runs a **table expression** and returns its rows.
- `SUMMARIZECOLUMNS` builds the same table a visual would: one row per `Product[Category]`, with a column named `"Total Sales"` holding the measure.
- `ORDER BY ... DESC` sorts the result (use `ASC` or nothing for ascending).

Each row of the result is a **filter context**: in the "Bikes" row the measure only sees bike sales. In this course every `EVALUATE` result is printed in the console as a table, like a visual.

`EVALUATE` needs a table. To see one value, wrap it in braces: `EVALUATE { [Total Sales] }`.
=== task
Below the measure, write a query that shows `Total Sales` by `Product[Category]`, with the measure column named `"Total Sales"`, sorted from the highest sales to the lowest.
=== hint
Use `EVALUATE SUMMARIZECOLUMNS(Product[Category], "Total Sales", [Total Sales])` and then `ORDER BY [Total Sales] DESC` on the next line.
=== starter
Total Sales = SUM(Sales[Amount])

// Write an EVALUATE query here
=== solution
Total Sales = SUM(Sales[Amount])

EVALUATE
SUMMARIZECOLUMNS(
    Product[Category],
    "Total Sales", [Total Sales]
)
ORDER BY [Total Sales] DESC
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
expr | The query returns one row per category (3) | $query(0).length === 3
expr | Bikes is first with 8400 | $query(0)[0]["Product[Category]"] === "Bikes" && $query(0)[0]["Total Sales"] === 8400
expr | Accessories (510) is last | $query(0)[2]["Product[Category]"] === "Accessories" && $query(0)[2]["Total Sales"] === 510
includes | The console prints the query result | EVALUATE #1
