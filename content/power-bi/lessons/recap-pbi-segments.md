---
title: Recap: Customer Tiers
kind: mastery
xp: 25
gems: 5
---
=== theory
This recap combines iterators, logic and variables into a customer segmentation:

- A **tier measure** reads `[Total Sales]` once into a variable and classifies it with `SWITCH(TRUE(), ...)`.
- A **count of customers that meet a condition** iterates the customers with `FILTER(VALUES(Customer[Customer]), [Total Sales] >= 3000)`. The measure reference inside FILTER triggers context transition, so each customer's own sales are tested.
- A query shows the result per customer.
=== task
`Total Sales` exists. Create:
1. `Customer Tier`: store `[Total Sales]` in a variable; return BLANK if it is blank, `"Gold"` if >= 3000, `"Silver"` if >= 1350, else `"Bronze"`.
2. `Gold Customers` = number of customers whose `[Total Sales]` is at least 3000.
3. A query grouped by `Customer[Customer]` with `"Sales"` and `"Tier"`, ordered by `[Sales]` descending.
=== hint
`Gold Customers = COUNTROWS(FILTER(VALUES(Customer[Customer]), [Total Sales] >= 3000))`
=== starter
Total Sales = SUM(Sales[Amount])

// Customer Tier, Gold Customers, query
=== solution
Total Sales = SUM(Sales[Amount])

Customer Tier =
    VAR S = [Total Sales]
    RETURN
        SWITCH(TRUE(),
            ISBLANK(S), BLANK(),
            S >= 3000, "Gold",
            S >= 1350, "Silver",
            "Bronze")

Gold Customers = COUNTROWS(FILTER(VALUES(Customer[Customer]), [Total Sales] >= 3000))

EVALUATE
SUMMARIZECOLUMNS(Customer[Customer], "Sales", [Total Sales], "Tier", [Customer Tier])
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
expr | Ana is Gold, Dev is Silver, Chloe is Bronze | $measure("Customer Tier", {"Customer[Customer]": "Ana"}) === "Gold" && $measure("Customer Tier", {"Customer[Customer]": "Dev"}) === "Silver" && $measure("Customer Tier", {"Customer[Customer]": "Chloe"}) === "Bronze"
expr | Gold Customers is 2 | $measure("Gold Customers") === 2
expr | No UK customer is Gold (BLANK) | $measure("Gold Customers", {"Customer[Country]": "UK"}) === null
expr | The query starts with Ben (3530, Gold) and ends with Chloe | $query(0).length === 4 && $query(0)[0]["Customer"] === "Ben" && $query(0)[0]["Tier"] === "Gold" && $query(0)[3]["Customer"] === "Chloe"
