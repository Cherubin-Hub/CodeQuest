---
title: IF, SWITCH and Logical Operators
kind: theory_practice
xp: 10
---
=== theory
**IF(condition, then, else)** returns one of two values. If you leave out `else`, it returns BLANK.

Combine conditions with `&&` (and), `||` (or) and `NOT`. The functions `AND(a, b)` and `OR(a, b)` take exactly **two** arguments; for more, use the operators.

**SWITCH(expression, value1, result1, value2, result2, ..., else)** compares one expression against a list of values:

```
Region = SWITCH(Customer[Country], "UK", "Europe", "Philippines", "Asia", "Other")
```

**SWITCH(TRUE(), ...)** is the readable way to write a chain of conditions; the first condition that is TRUE wins:

```
Sales Band =
    SWITCH(TRUE(),
        [Total Sales] >= 3000, "High",
        [Total Sales] >= 500, "Medium",
        "Low")
```

Watch out for BLANK: a band measure that returns "Low" for empty cells makes visuals show rows with no data. Guard it with `ISBLANK`.
=== task
`Total Sales` exists. Create:
1. The column `Sales[Size]`: `"Large"` when `Sales[Amount] >= 1000`, `"Medium"` when it is `>= 100`, otherwise `"Small"`.
2. The measure `Sales Band`: BLANK when `[Total Sales]` is blank; otherwise `"High"` (>= 3000), `"Medium"` (>= 500) or `"Low"`.
=== hint
`Sales Band = IF(ISBLANK([Total Sales]), BLANK(), SWITCH(TRUE(), ...))`
=== starter
Total Sales = SUM(Sales[Amount])

// Sales[Size]

// Sales Band
=== solution
Total Sales = SUM(Sales[Amount])

Sales[Size] = IF(Sales[Amount] >= 1000, "Large", IF(Sales[Amount] >= 100, "Medium", "Small"))

Sales Band =
    IF(
        ISBLANK([Total Sales]),
        BLANK(),
        SWITCH(TRUE(),
            [Total Sales] >= 3000, "High",
            [Total Sales] >= 500, "Medium",
            "Low")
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
expr | 4 Large lines and 3 Small lines | $column("Sales[Size]").filter(s => s === "Large").length === 4 && $column("Sales[Size]").filter(s => s === "Small").length === 3
expr | Bikes are High, Clothing is Medium | $measure("Sales Band", {"Product[Category]": "Bikes"}) === "High" && $measure("Sales Band", {"Product[Category]": "Clothing"}) === "Medium"
expr | Accessories in 2023 (230) are Low | $measure("Sales Band", {"Product[Category]": "Accessories", "'Date'[Year]": 2023}) === "Low"
expr | A month without sales is BLANK | $measure("Sales Band", {"'Date'[Year Month]": "2023-05"}) === null
