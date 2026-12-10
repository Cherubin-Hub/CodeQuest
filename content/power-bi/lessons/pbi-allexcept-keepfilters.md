---
title: ALLEXCEPT and KEEPFILTERS
kind: theory_practice
xp: 10
---
=== theory
**ALLEXCEPT(table, column, ...)** removes all filters from a table *except* the listed columns. It's the classic "share within parent" pattern:

```
Category Total = CALCULATE([Total Sales], ALLEXCEPT(Product, Product[Category]))
Share of Category = DIVIDE([Total Sales], [Category Total])
```

In a matrix with Category > Product on rows, the "Helmet" row is filtered by both Category = "Accessories" and Product = "Helmet". ALLEXCEPT removes the product filter but keeps the category filter, so the denominator is the Accessories total. (If only Product were on the rows, there would be no category filter to keep, and the denominator would be the grand total.)

**KEEPFILTERS(filter)** changes CALCULATE's default *overwrite* behaviour into *intersect*:

```
Red Sales      = CALCULATE([Total Sales], Product[Color] = "Red")
Red Sales Keep = CALCULATE([Total Sales], KEEPFILTERS(Product[Color] = "Red"))
```

In a row for `Product[Color] = "Black"`, `Red Sales` shows the red total (black was overwritten), while `Red Sales Keep` shows BLANK: black AND red matches nothing.
=== task
`Total Sales` exists. Create:
1. `Category Total` with `ALLEXCEPT(Product, Product[Category])`.
2. `Share of Category` = Total Sales / Category Total.
3. `Red Sales Keep` = Total Sales for red products, intersected with existing filters using `KEEPFILTERS`.
=== hint
Put the whole condition inside KEEPFILTERS: `KEEPFILTERS(Product[Color] = "Red")`.
=== starter
Total Sales = SUM(Sales[Amount])

// Category Total, Share of Category, Red Sales Keep
=== solution
Total Sales = SUM(Sales[Amount])

Category Total = CALCULATE([Total Sales], ALLEXCEPT(Product, Product[Category]))
Share of Category = DIVIDE([Total Sales], [Category Total])
Red Sales Keep = CALCULATE([Total Sales], KEEPFILTERS(Product[Color] = "Red"))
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
expr | Category Total on the Helmet row is the Accessories total (510) | $measure("Category Total", {"Product[Category]": "Accessories", "Product[Product]": "Helmet"}) === 510
expr | Helmet is 360 / 510 of its category | $near($measure("Share of Category", {"Product[Category]": "Accessories", "Product[Product]": "Helmet"}), 360 / 510)
expr | Red Sales Keep is 5250 overall | $measure("Red Sales Keep") === 5250
expr | Red Sales Keep is BLANK for black products | $measure("Red Sales Keep", {"Product[Color]": "Black"}) === null
expr | Red Sales Keep for Bikes is 4800 | $measure("Red Sales Keep", {"Product[Category]": "Bikes"}) === 4800
