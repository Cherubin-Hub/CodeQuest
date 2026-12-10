---
title: Filter Context
kind: theory_practice
xp: 10
---
=== theory
The **filter context** is the set of filters active when a measure is evaluated. It comes from:

- the row and column headers of a matrix or table visual (`'Date'[Year] = 2024`, `Product[Category] = "Clothing"`),
- slicers and the filter pane,
- cross-filtering from other visuals on the page.

All filters are combined with AND. Each one is applied to its own table and then flows through relationships to the fact table. So the cell *2024 / Clothing* evaluates `SUM(Sales[Amount])` over only the sales rows whose date is in 2024 **and** whose product is clothing.

A query with two grouping columns produces exactly these cells:

```
EVALUATE
SUMMARIZECOLUMNS('Date'[Year], Product[Category], "Total Sales", [Total Sales])
```

Combinations with no sales (BLANK measure) are left out, just like empty cells in a visual.
=== task
1. Create `Total Sales` and `Units` (sum of `Sales[Quantity]`).
2. Write a query grouped by `'Date'[Year]` and `Product[Category]` with the columns `"Total Sales"` and `"Units"`.
=== hint
List both grouping columns first, then the name/expression pairs.
=== starter
// Measures

// Query by year and category
=== solution
Total Sales = SUM(Sales[Amount])
Units = SUM(Sales[Quantity])

EVALUATE
SUMMARIZECOLUMNS(
    'Date'[Year],
    Product[Category],
    "Total Sales", [Total Sales],
    "Units", [Units]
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
expr | 2024 Clothing sales are 400 | $measure("Total Sales", {"'Date'[Year]": 2024, "Product[Category]": "Clothing"}) === 400
expr | Two filters on the same table combine: Black bikes sold 3600 | $measure("Total Sales", {"Product[Category]": "Bikes", "Product[Color]": "Black"}) === 3600
expr | The query has 6 cells (2 years x 3 categories) | $query(0).length === 6
expr | 2023 Bikes row: 4500 sales, 4 units | $query(0).some(r => r["Year"] === 2023 && r["Category"] === "Bikes" && r["Total Sales"] === 4500 && r["Units"] === 4)
