---
title: Challenge: Shares of All and of Selection
kind: mastery
xp: 25
gems: 5
---
=== theory
Users often filter a page with a slicer and expect percentages to add up to 100% of **what they selected**. `ALL` and `REMOVEFILTERS` ignore the slicer too. **ALLSELECTED** restores the filters that came from outside the visual (slicers, page filters, and the filter arguments of `SUMMARIZECOLUMNS`) while removing the visual's own row and column filters:

```
Share of Selected = DIVIDE([Total Sales], CALCULATE([Total Sales], ALLSELECTED(Product)))
```

In a query, a filter table passed to `SUMMARIZECOLUMNS` plays the role of a slicer:

```
EVALUATE
SUMMARIZECOLUMNS(
    Product[Product],
    FILTER(ALL(Product[Category]), Product[Category] = "Accessories"),
    "Sales", [Total Sales]
)
```
=== task
`Total Sales` exists. Create:
1. `Share of All` = Total Sales / Total Sales with `ALL(Product)`.
2. `Share of Selected` = Total Sales / Total Sales with `ALLSELECTED(Product)`.
3. A query grouped by `Product[Product]`, filtered to the `"Accessories"` category with `FILTER(ALL(Product[Category]), ...)`, with the columns `"Sales"`, `"Share of All"` and `"Share of Selected"`.
=== hint
The filter table goes between the grouping column and the first `"Name", expression` pair.
=== starter
Total Sales = SUM(Sales[Amount])

// Share of All, Share of Selected

// Query: products in the Accessories category
=== solution
Total Sales = SUM(Sales[Amount])

Share of All = DIVIDE([Total Sales], CALCULATE([Total Sales], ALL(Product)))
Share of Selected = DIVIDE([Total Sales], CALCULATE([Total Sales], ALLSELECTED(Product)))

EVALUATE
SUMMARIZECOLUMNS(
    Product[Product],
    FILTER(ALL(Product[Category]), Product[Category] = "Accessories"),
    "Sales", [Total Sales],
    "Share of All", [Share of All],
    "Share of Selected", [Share of Selected]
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
expr | Share of All for Helmet is 360 / 9540 | $near($measure("Share of All", {"Product[Product]": "Helmet"}), 360 / 9540)
expr | With only Accessories selected, its share of selection is 1 | $measure("Share of Selected", {"Product[Category]": "Accessories"}) === 1
expr | The query lists the 2 accessories | $query(0).length === 2
expr | Helmet is 360 / 510 of the selection | $query(0).some(r => r["Product"] === "Helmet" && $near(r["Share of Selected"], 360 / 510))
expr | Bottle is 150 / 9540 of all sales | $query(0).some(r => r["Product"] === "Bottle" && $near(r["Share of All"], 150 / 9540))
