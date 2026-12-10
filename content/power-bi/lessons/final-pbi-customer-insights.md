---
title: Final Challenge: Customer Insights
kind: mastery
xp: 25
gems: 5
---
=== theory
Customer analytics questions are mostly about **counting customers that meet a condition**:

- *Active customers*: distinct customer keys in the fact table.
- *Repeat customers*: iterate the customers, keep those whose order count (via context transition) passes a threshold, and count them.

Remember that `COUNTROWS` of an empty table is BLANK, which is exactly what a visual should show when nobody qualifies.
=== task
Create:
1. `Total Sales`, `Order Count` (rows of Sales) and `Active Customers` (distinct `Sales[CustomerKey]`).
2. `Avg Sales per Customer` = sales / active customers.
3. `Repeat Customers` = number of customers in `VALUES(Customer[Customer])` whose `[Order Count]` is at least 4.
4. A query grouped by `Customer[Country]` with `"Customers"` (Active Customers), `"Avg Sales"` and `"Repeat"`.
=== hint
`Repeat Customers = COUNTROWS(FILTER(VALUES(Customer[Customer]), [Order Count] >= 4))`
=== starter
// Customer measures

// Query by country
=== solution
Total Sales = SUM(Sales[Amount])
Order Count = COUNTROWS(Sales)
Active Customers = DISTINCTCOUNT(Sales[CustomerKey])
Avg Sales per Customer = DIVIDE([Total Sales], [Active Customers])
Repeat Customers = COUNTROWS(FILTER(VALUES(Customer[Customer]), [Order Count] >= 4))

EVALUATE
SUMMARIZECOLUMNS(
    Customer[Country],
    "Customers", [Active Customers],
    "Avg Sales", [Avg Sales per Customer],
    "Repeat", [Repeat Customers]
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
expr | Repeat Customers is 3 overall | $measure("Repeat Customers") === 3
expr | Nobody ordered 4+ times in 2024 (BLANK) | $measure("Repeat Customers", {"'Date'[Year]": 2024}) === null
expr | Avg Sales per Customer in the Philippines is 3425 | $measure("Avg Sales per Customer", {"Customer[Country]": "Philippines"}) === 3425
expr | The UK row: 2 customers, avg 1345, 1 repeat customer | $query(0).some(r => r["Country"] === "UK" && r["Customers"] === 2 && r["Avg Sales"] === 1345 && r["Repeat"] === 1)
