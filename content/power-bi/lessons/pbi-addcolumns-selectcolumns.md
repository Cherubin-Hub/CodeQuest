---
title: ADDCOLUMNS, SELECTCOLUMNS and Calculated Tables
kind: theory_practice
xp: 10
---
=== theory
DAX table functions build new tables:

- `VALUES(Product[Product])`: one row per visible product.
- `ADDCOLUMNS(table, "Name", expression, ...)`: keeps the table's columns and adds computed ones. The expression runs in a **row context** for each row; a measure reference triggers context transition, so you get each product's own value.
- `SELECTCOLUMNS(table, "Name", expression, ...)`: returns *only* the columns you list (handy to rename or reshape).

```
Product Summary =
    ADDCOLUMNS(
        VALUES(Product[Product]),
        "Sales", [Total Sales],
        "Orders", [Order Count]
    )
```

Written in the model like a measure, an expression that returns a **table** becomes a **calculated table** (Modeling > New table in Power BI Desktop). It is computed at refresh and stored, so it does not react to slicers. You can use the same expression after `EVALUATE` to inspect it.
=== task
`Total Sales` and `Order Count` exist.
1. Create the calculated table `Product Summary` exactly as in the example.
2. Write a query that returns `SELECTCOLUMNS(Customer, "Name", Customer[Customer], "Country", Customer[Country])`.
=== hint
A calculated table is defined like a measure: `Product Summary = ADDCOLUMNS(...)`.
=== starter
Total Sales = SUM(Sales[Amount])
Order Count = COUNTROWS(Sales)

// Calculated table Product Summary

// Query with SELECTCOLUMNS
=== solution
Total Sales = SUM(Sales[Amount])
Order Count = COUNTROWS(Sales)

Product Summary =
    ADDCOLUMNS(
        VALUES(Product[Product]),
        "Sales", [Total Sales],
        "Orders", [Order Count]
    )

EVALUATE
SELECTCOLUMNS(Customer, "Name", Customer[Customer], "Country", Customer[Country])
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
expr | Product Summary is a calculated table with 6 rows | $isTable("Product Summary") && $table("Product Summary").length === 6
expr | Mountain Bike: 4800 sales in 3 orders | $table("Product Summary").some(r => r["Product"] === "Mountain Bike" && r["Sales"] === 4800 && r["Orders"] === 3)
expr | Bottle: 150 sales in 2 orders | $table("Product Summary").some(r => r["Product"] === "Bottle" && r["Sales"] === 150 && r["Orders"] === 2)
expr | The query returns 4 customers with only Name and Country | $query(0).length === 4 && $query(0)[2]["Name"] === "Chloe" && $query(0)[2]["Country"] === "UK" && Object.keys($query(0)[0]).length === 4
