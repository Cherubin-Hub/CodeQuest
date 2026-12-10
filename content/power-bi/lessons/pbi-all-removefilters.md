---
title: Percent of Total with REMOVEFILTERS
kind: theory_practice
xp: 10
---
=== theory
To compute a share you need two numbers in the same cell: the value for the current selection and the value for **everything**. `CALCULATE` can remove filters:

```
All Product Sales = CALCULATE([Total Sales], REMOVEFILTERS(Product))
Category Share = DIVIDE([Total Sales], [All Product Sales])
```

- `REMOVEFILTERS(Product)` removes every filter on the `Product` table (category, color, product name...).
- `REMOVEFILTERS(Product[Category])` removes only the filter on that column.
- `ALL(...)` does the same thing when used as a `CALCULATE` filter; `ALL` can also be used as a table function (`ALL(Product[Category])` = all categories, ignoring filters).

Filters on other tables are kept. In a 2024 cell, `All Product Sales` is the 2024 total for all products, so the share is "share of 2024".
=== task
`Total Sales` exists. Create:
1. `All Product Sales` = Total Sales with all filters on `Product` removed.
2. `Category Share` = Total Sales divided by All Product Sales (use `DIVIDE`).
=== hint
`CALCULATE([Total Sales], REMOVEFILTERS(Product))`
=== starter
Total Sales = SUM(Sales[Amount])

// All Product Sales and Category Share
=== solution
Total Sales = SUM(Sales[Amount])

All Product Sales = CALCULATE([Total Sales], REMOVEFILTERS(Product))
Category Share = DIVIDE([Total Sales], [All Product Sales])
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
expr | All Product Sales ignores the category: 9540 | $measure("All Product Sales", {"Product[Category]": "Clothing"}) === 9540
expr | ...and the product name: 9540 | $measure("All Product Sales", {"Product[Product]": "Helmet"}) === 9540
expr | Clothing share is 630 / 9540 | $near($measure("Category Share", {"Product[Category]": "Clothing"}), 630 / 9540)
expr | Year filters stay: Clothing share of 2024 is 400 / 4580 | $near($measure("Category Share", {"Product[Category]": "Clothing", "'Date'[Year]": 2024}), 400 / 4580)
expr | The grand total share is 1 | $measure("Category Share") === 1
