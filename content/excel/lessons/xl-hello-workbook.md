---
title: Cells, Values, and Your First Sheet
kind: theory_practice
xp: 10
---
=== theory
An Excel **workbook** (`.xlsx` file) holds one or more **sheets**. Each sheet is a grid: **columns** are lettered `A, B, C, ...` and **rows** are numbered `1, 2, 3, ...`. A **cell** is named by its column and row, so `B3` is column B, row 3. The name is the cell's **address**.

In CodeQuest you write a workbook as plain text, one cell per line: the address, a colon, then what you would type into that cell:

```text
# Lines that start with # are comments
A1: Fruit
B1: Price
A2: Apples
B2: 1.25
```

You can also fill a whole row at once with `|` between the values (left to right, starting at the address):

```text
A1: Fruit | Price | In stock
```

When you click **Run**, the console shows the calculated grid, just like the Excel window.

Excel decides what kind of **value** you typed:
- **Numbers** like `1.25`, `1,200`, `$4.50` or `15%` (stored as `0.15`). Excel right-aligns numbers.
- **Text** like `Apples`. Excel left-aligns text.
- **Logical values** `TRUE` and `FALSE`.
- **Dates** like `3/15/2024` (also `2024-03-15`). Excel stores dates as numbers too (you will see why later).

Sometimes a value *looks* like a number but must stay text, such as a product code `007`. Typing `007` would give the number `7`. Start it with an apostrophe, `'007`, and Excel keeps it as the text `007`, exactly as in real Excel. (To keep extra spaces in text, wrap it in double quotes: `"  spaced  "`.)
=== task
Build a small price list:
1. Row 1 headers: `A1` = `Fruit`, `B1` = `Price`, `C1` = `In stock`, `D1` = `Code`.
2. Row 2: `Apples`, the number `1.25`, `TRUE`, and the code `007` kept as text.
3. Row 3: `Pears`, the number `0.9`, `FALSE`, and the code `012` kept as text.
=== hint
Use the row form `A2: Apples | 1.25 | TRUE | '007` and remember the apostrophe in front of codes with leading zeros.
=== starter
# Your first sheet. One cell per line, or a whole row with |
A1: Fruit
=== solution
A1: Fruit | Price | In stock | Code
A2: Apples | 1.25 | TRUE | '007
A3: Pears | 0.9 | FALSE | '012
=== tests
expr | Row 1 holds the four headers | JSON.stringify($values("A1:D1")) === JSON.stringify(["Fruit","Price","In stock","Code"])
expr | Prices are real numbers (1.25 and 0.9) | $value("B2") === 1.25 && $value("B3") === 0.9
expr | In stock holds the logical values TRUE and FALSE | $value("C2") === true && $value("C3") === false
expr | Codes keep their leading zeros as text | $value("D2") === "007" && $value("D3") === "012"
expr | Fruit names are in A2 and A3 | $value("A2") === "Apples" && $value("A3") === "Pears"
