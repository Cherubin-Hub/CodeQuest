---
title: Final Project: Sales Dashboard Model
kind: project
xp: 100
gems: 25
---
=== theory
Time to build the complete DAX layer of a **sales dashboard**. The report will have KPI cards, a category table, a top-products chart and a year-over-year status. Your job is the model: measures, one calculated column, and two queries that preview the visuals.

The data model is the familiar star schema: `Sales` (fact), `Product`, `Customer`, and a marked `'Date'` table.

Work through the requirements one at a time and click Run often; the console shows every measure's grand total and every query result. Reuse measures instead of repeating formulas, use `DIVIDE` for every ratio, and guard ranks with `HASONEVALUE`.
=== task
Build the model in `model.dax`:

1. **Base measures**: `Total Sales` (sum of Amount), `Total Cost` (sum of Cost), `Order Count` (rows of Sales), `Units` (sum of Quantity).
2. **Derived measures**: `Gross Profit` (sales - cost), `Gross Margin %` (profit / sales), `Avg Order Value` (sales / orders).
3. **Calculated column** `Sales[Order Size]`: `"Large"` when `Sales[Amount] >= 1000`, otherwise `"Standard"`.
4. **Share and rank**: `Category Share` = sales / sales with `REMOVEFILTERS(Product)`; `Product Rank` = `RANKX(ALL(Product[Product]), [Total Sales])`, BLANK unless exactly one product is visible.
5. **Time intelligence**: `Sales YTD` (`TOTALYTD`), `Sales PY` (`SAMEPERIODLASTYEAR`), `YoY %` (change / Sales PY).
6. **Status**: `KPI Status` = `"New"` when `Sales PY` is blank, `"Growing"` when `YoY %` >= 0, else `"Declining"`.
7. **Query 1** (category table): by `Product[Category]` with `"Sales"`, `"Margin"` (Gross Margin %) and `"Share"`, ordered by `[Sales]` descending.
8. **Query 2** (top products): `TOPN(3, ADDCOLUMNS(VALUES(Product[Product]), "Sales", [Total Sales], "Rank", [Product Rank]), [Sales])`, ordered by `[Sales]` descending.
=== hint
Write `KPI Status` with `SWITCH(TRUE(), ISBLANK([Sales PY]), "New", [YoY %] >= 0, "Growing", "Declining")`.
=== starter
// 1. Base measures

// 2. Derived measures

// 3. Sales[Order Size]

// 4. Category Share and Product Rank

// 5. Sales YTD, Sales PY, YoY %

// 6. KPI Status

// 7. Query: category table

// 8. Query: top 3 products
=== solution
// 1. Base measures
Total Sales = SUM(Sales[Amount])
Total Cost = SUM(Sales[Cost])
Order Count = COUNTROWS(Sales)
Units = SUM(Sales[Quantity])

// 2. Derived measures
Gross Profit = [Total Sales] - [Total Cost]
Gross Margin % = DIVIDE([Gross Profit], [Total Sales])
Avg Order Value = DIVIDE([Total Sales], [Order Count])

// 3. Calculated column
Sales[Order Size] = IF(Sales[Amount] >= 1000, "Large", "Standard")

// 4. Share and rank
Category Share = DIVIDE([Total Sales], CALCULATE([Total Sales], REMOVEFILTERS(Product)))
Product Rank =
    IF(
        HASONEVALUE(Product[Product]),
        RANKX(ALL(Product[Product]), [Total Sales])
    )

// 5. Time intelligence
Sales YTD = TOTALYTD([Total Sales], 'Date'[Date])
Sales PY = CALCULATE([Total Sales], SAMEPERIODLASTYEAR('Date'[Date]))
YoY % = DIVIDE([Total Sales] - [Sales PY], [Sales PY])

// 6. Status
KPI Status =
    SWITCH(TRUE(),
        ISBLANK([Sales PY]), "New",
        [YoY %] >= 0, "Growing",
        "Declining")

// 7. Category table
EVALUATE
SUMMARIZECOLUMNS(
    Product[Category],
    "Sales", [Total Sales],
    "Margin", [Gross Margin %],
    "Share", [Category Share]
)
ORDER BY [Sales] DESC

// 8. Top 3 products
EVALUATE
TOPN(3, ADDCOLUMNS(VALUES(Product[Product]), "Sales", [Total Sales], "Rank", [Product Rank]), [Sales])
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
expr | 1. Base measures: 9540 sales, 5262 cost, 16 orders, 47 units | $measure("Total Sales") === 9540 && $measure("Total Cost") === 5262 && $measure("Order Count") === 16 && $measure("Units") === 47
expr | 2. Derived: Gross Profit 4278, margin 4278 / 9540, AOV for Bikes 1400 | $measure("Gross Profit") === 4278 && $near($measure("Gross Margin %"), 4278 / 9540) && $measure("Avg Order Value", {"Product[Category]": "Bikes"}) === 1400
expr | 3. Sales[Order Size] marks 4 lines as Large | $isColumn("Sales[Order Size]") && $column("Sales[Order Size]").filter(s => s === "Large").length === 4 && $column("Sales[Order Size]")[1] === "Standard"
expr | 4a. Category Share of Clothing in 2024 is 400 / 4580 | $near($measure("Category Share", {"Product[Category]": "Clothing", "'Date'[Year]": 2024}), 400 / 4580)
expr | 4b. Product Rank: Jersey is 3rd, the total is BLANK | $measure("Product Rank", {"Product[Product]": "Jersey"}) === 3 && $measure("Product Rank") === null
expr | 5. YTD (2024-03) 3200, PY (2024) 4960, YoY % (2024) correct | $measure("Sales YTD", {"'Date'[Year Month]": "2024-03"}) === 3200 && $measure("Sales PY", {"'Date'[Year]": 2024}) === 4960 && $near($measure("YoY %", {"'Date'[Year]": 2024}), -380 / 4960)
expr | 6. KPI Status: 2023 New, 2024 Declining, Clothing 2024 Growing | $measure("KPI Status", {"'Date'[Year]": 2023}) === "New" && $measure("KPI Status", {"'Date'[Year]": 2024}) === "Declining" && $measure("KPI Status", {"'Date'[Year]": 2024, "Product[Category]": "Clothing"}) === "Growing"
expr | 7. Category query: Bikes, Clothing, Accessories with margin and share | JSON.stringify($query(0).map(r => r["Category"])) === '["Bikes","Clothing","Accessories"]' && $near($query(0)[1]["Margin"], 0.6) && $near($query(0)[0]["Share"], 8400 / 9540)
expr | 8. Top products query: 3 rows, ranks 1, 2, 3 | $query(1).length === 3 && JSON.stringify($query(1).map(r => r["Rank"])) === "[1,2,3]" && $query(1)[0]["Product"] === "Mountain Bike"
