---
title: Ranking with RANKX and TOPN
kind: theory_practice
xp: 10
---
=== theory
**RANKX(table, expression [, value] [, order] [, ties])** ranks the current item against every row of a table:

```
Product Rank = RANKX(ALL(Product[Product]), [Total Sales])
```

1. For each product in `ALL(Product[Product])` (all products, ignoring filters) it evaluates `[Total Sales]`, thanks to context transition.
2. It evaluates `[Total Sales]` in the current context (e.g. the "Jersey" row).
3. It returns the position: 1 = highest (default order is `DESC`; pass `ASC` for lowest first). Ties share a rank; `DENSE` as the last argument avoids gaps after ties.

Using `ALL` matters: with `VALUES(Product[Product])`, a product row would only see itself and every product would rank 1.

**TOPN(n, table, orderBy [, order])** returns the top *n* rows of a table (more if there are ties):

```
EVALUATE
TOPN(3, ADDCOLUMNS(VALUES(Product[Product]), "Sales", [Total Sales]), [Sales], DESC)
ORDER BY [Sales] DESC
```

TOPN doesn't sort its output; add `ORDER BY` to the query.
=== task
`Total Sales` exists.
1. Create `Product Rank` as in the example.
2. Write the TOPN query above, returning the 3 best-selling products with a `"Sales"` column, ordered by `[Sales]` descending.
=== hint
Copy the query structure: `EVALUATE TOPN(3, ADDCOLUMNS(...), [Sales], DESC)` then `ORDER BY [Sales] DESC`.
=== starter
Total Sales = SUM(Sales[Amount])

// Product Rank

// Top 3 products query
=== solution
Total Sales = SUM(Sales[Amount])

Product Rank = RANKX(ALL(Product[Product]), [Total Sales])

EVALUATE
TOPN(3, ADDCOLUMNS(VALUES(Product[Product]), "Sales", [Total Sales]), [Sales], DESC)
ORDER BY [Sales] DESC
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
expr | Mountain Bike ranks 1, Jersey 3, Bottle 6 | $measure("Product Rank", {"Product[Product]": "Mountain Bike"}) === 1 && $measure("Product Rank", {"Product[Product]": "Jersey"}) === 3 && $measure("Product Rank", {"Product[Product]": "Bottle"}) === 6
expr | In 2023 the Helmet ranks 3rd | $measure("Product Rank", {"Product[Product]": "Helmet", "'Date'[Year]": 2023}) === 3
expr | The query returns 3 products | $query(0).length === 3
expr | ...Mountain Bike, Road Bike, Jersey in that order | JSON.stringify($query(0).map(r => r["Product"])) === '["Mountain Bike","Road Bike","Jersey"]'
