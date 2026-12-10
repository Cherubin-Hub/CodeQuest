---
title: Counting Rows and Distinct Values
kind: theory_practice
xp: 10
---
=== theory
DAX has several counting functions, and choosing the right one matters:

| Function | Counts |
| --- | --- |
| `COUNTROWS(Sales)` | rows of a table (the usual way to count orders) |
| `COUNT(Sales[Amount])` | non-blank values in a column |
| `COUNTBLANK(Sales[Amount])` | blank values in a column |
| `DISTINCTCOUNT(Sales[CustomerKey])` | different values in a column |

`DISTINCTCOUNT` on a **fact-table key** answers "how many customers/products were involved in these sales?". Because the fact table is filtered by every dimension, this number reacts correctly to any slicer: filter on Clothing and you get only the customers who bought clothing.

`COUNTROWS(Customer)` instead counts customers in the dimension, which ignores filters on other dimensions (single-direction relationships).
=== task
Create:
1. `Order Count` = rows of `Sales`.
2. `Active Customers` = distinct `Sales[CustomerKey]` values.
3. `Products Sold` = distinct `Sales[ProductKey]` values.
=== hint
`Active Customers = DISTINCTCOUNT(Sales[CustomerKey])`
=== starter
// Three counting measures
=== solution
Order Count = COUNTROWS(Sales)
Active Customers = DISTINCTCOUNT(Sales[CustomerKey])
Products Sold = DISTINCTCOUNT(Sales[ProductKey])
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
expr | Order Count is 16 | $measure("Order Count") === 16
expr | Active Customers is 4 overall | $measure("Active Customers") === 4
expr | Clothing in 2024: 2 customers and 2 products | $measure("Active Customers", {"Product[Category]": "Clothing", "'Date'[Year]": 2024}) === 2 && $measure("Products Sold", {"Product[Category]": "Clothing", "'Date'[Year]": 2024}) === 2
expr | Products Sold for the UK is 6 | $measure("Products Sold", {"Customer[Country]": "UK"}) === 6
expr | Ben (customer 2) bought 4 different products | $measure("Products Sold", {"Customer[Customer]": "Ben"}) === 4
