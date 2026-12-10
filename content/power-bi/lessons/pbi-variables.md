---
title: Variables and FORMAT
kind: theory_practice
xp: 10
---
=== theory
**Variables** make measures readable and faster. `VAR` stores a value (or a table), and `RETURN` gives the result:

```
Margin Label =
    VAR Sales = [Total Sales]
    VAR Profit = Sales - [Total Cost]
    VAR Pct = DIVIDE(Profit, Sales)
    RETURN FORMAT(Pct, "0.0%")
```

- Each variable is evaluated once, where it is defined, in the filter context at that point. Using it twice doesn't recalculate it.
- Variables are constants: a VAR defined outside a `CALCULATE` doesn't change inside it.

**FORMAT(value, format)** turns a number or date into text with a format string:

| Format | 1234.5 / 0.4485 gives |
| --- | --- |
| `"#,##0"` | `1,235` |
| `"#,##0.00"` | `1,234.50` |
| `"$#,##0"` | `$1,235` |
| `"0.0%"` | `44.9%` |

FORMAT returns **text**, so use it for labels and titles, not for numbers you still want to sort or chart.
=== task
`Total Sales` and `Total Cost` exist. Create:
1. `Margin Label` exactly like the example: variables for sales, profit and the percentage, returning `FORMAT(..., "0.0%")`.
2. `Sales Label` = the text `"$"`-formatted total with thousands separator and no decimals, using `FORMAT([Total Sales], "$#,##0")`.
=== hint
Every VAR needs a name, `=`, and an expression; the block ends with one RETURN.
=== starter
Total Sales = SUM(Sales[Amount])
Total Cost = SUM(Sales[Cost])

// Margin Label with VAR / RETURN

// Sales Label
=== solution
Total Sales = SUM(Sales[Amount])
Total Cost = SUM(Sales[Cost])

Margin Label =
    VAR Sales = [Total Sales]
    VAR Profit = Sales - [Total Cost]
    VAR Pct = DIVIDE(Profit, Sales)
    RETURN FORMAT(Pct, "0.0%")

Sales Label = FORMAT([Total Sales], "$#,##0")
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
expr | Margin Label is 44.8% overall | $measure("Margin Label") === "44.8%"
expr | Margin Label for Bikes is 42.9% | $measure("Margin Label", {"Product[Category]": "Bikes"}) === "42.9%"
expr | Sales Label is $9,540 | $measure("Sales Label") === "$9,540"
code | Uses VAR and RETURN | /VAR[\s\S]+RETURN/
