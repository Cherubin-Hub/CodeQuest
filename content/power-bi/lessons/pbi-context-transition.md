---
title: Context Transition
kind: theory_practice
xp: 10
---
=== theory
Suppose you want the sales of the **best customer**. Iterate the customers and take the max:

```
Best Customer (wrong) = MAXX(VALUES(Customer[Customer]), SUM(Sales[Amount]))
```

This returns 9540, the grand total. Inside `MAXX` there is a row context on a customer, but `SUM` ignores row contexts: it only sees the **filter context**, which still contains all customers.

The fix is **context transition**: `CALCULATE` converts the current row context into an equivalent filter context. For the row "Ana", it adds the filter `Customer[Customer] = "Ana"`, so `SUM` only sees Ana's sales.

```
Best Customer Sales = MAXX(VALUES(Customer[Customer]), CALCULATE(SUM(Sales[Amount])))
Best Customer Sales = MAXX(VALUES(Customer[Customer]), [Total Sales])
```

The second form works because **every measure reference has a hidden CALCULATE around it**. That's why referencing measures inside iterators "just works".
=== task
`Total Sales` exists and the starter's `Best Customer Sales` returns the grand total. Fix it with context transition, then add `Avg Sales per Customer` = AVERAGEX over `VALUES(Customer[Customer])` of `[Total Sales]`.
=== hint
Replace `SUM(Sales[Amount])` inside MAXX with `[Total Sales]`.
=== starter
Total Sales = SUM(Sales[Amount])

Best Customer Sales = MAXX(VALUES(Customer[Customer]), SUM(Sales[Amount]))
=== solution
Total Sales = SUM(Sales[Amount])

Best Customer Sales = MAXX(VALUES(Customer[Customer]), [Total Sales])
Avg Sales per Customer = AVERAGEX(VALUES(Customer[Customer]), [Total Sales])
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
expr | Best Customer Sales is 3530 (Ben) | $measure("Best Customer Sales") === 3530
expr | Best UK customer bought 1410 | $measure("Best Customer Sales", {"Customer[Country]": "UK"}) === 1410
expr | Avg Sales per Customer is 2385 | $measure("Avg Sales per Customer") === 2385
expr | Avg Sales per UK customer is 1345 | $measure("Avg Sales per Customer", {"Customer[Country]": "UK"}) === 1345
