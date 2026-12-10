---
title: Relationships and Filter Direction
kind: theory_practice
xp: 10
---
=== theory
A **relationship** links a key column in a dimension to the matching column in the fact table:

```
Sales[ProductKey]  *  ──►  1  Product[ProductKey]
```

It is **one-to-many**: one product, many sales rows. By default the filter direction is **single**: filters flow from the *one* side to the *many* side.

- Filter `Product[Category] = "Bikes"` and `Sales` only shows bike rows, so `[Total Sales]` drops to the bike total.
- Filter `Customer[Country] = "UK"` and `Sales` only shows UK rows. But `Product` is **not** filtered: the filter would have to flow from Sales (many) up to Product (one), which single direction does not do. `COUNTROWS(Product)` still returns every product.

This is the most common surprise for new modelers: a dimension does not "know" about a filter on another dimension. Later we will count only products that were actually sold by counting fact rows instead (`DISTINCTCOUNT(Sales[ProductKey])`).
=== task
1. Create `Total Sales` (sum of `Sales[Amount]`) and `Product Count` (rows of `Product`).
2. Write a query with `SUMMARIZECOLUMNS` grouped by `Customer[Country]` with the columns `"Total Sales"` and `"Product Count"`.

Run it and look at the Product Count column.
=== hint
`EVALUATE SUMMARIZECOLUMNS(Customer[Country], "Total Sales", [Total Sales], "Product Count", [Product Count])`
=== starter
// 1. Two measures

// 2. A query by Customer[Country]
=== solution
Total Sales = SUM(Sales[Amount])
Product Count = COUNTROWS(Product)

EVALUATE
SUMMARIZECOLUMNS(
    Customer[Country],
    "Total Sales", [Total Sales],
    "Product Count", [Product Count]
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
expr | UK customers bought 2690 | $measure("Total Sales", {"Customer[Country]": "UK"}) === 2690
expr | A Country filter does not reach Product (still 6) | $measure("Product Count", {"Customer[Country]": "UK"}) === 6
expr | The query has 2 rows | $query(0).length === 2
expr | Philippines row shows 6850 and 6 products | $query(0).some(r => r["Customer[Country]"] === "Philippines" && r["Total Sales"] === 6850 && r["Product Count"] === 6)
