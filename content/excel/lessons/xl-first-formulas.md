---
title: Your First Formulas
kind: theory_practice
xp: 10
---
=== theory
A **formula** always starts with an equals sign `=`. Instead of typing a result, you tell Excel how to calculate it, usually from other cells:

```text
D2: =B2*C2
```

`B2` and `C2` are **cell references**. Excel reads their current values, multiplies them, and shows the result in `D2`. Change `B2` and `D2` recalculates instantly. That is the whole point of a spreadsheet.

The basic arithmetic operators are `+` (add), `-` (subtract), `*` (multiply) and `/` (divide).

Two classic beginner mistakes:
- Forgetting the `=`: typing `B2*C2` stores the *text* "B2*C2". Nothing is calculated.
- Typing the result by hand (`D2: 14`): it looks right today, but it will not update when the data changes. Always reference the cells.

In this lesson the sheet already holds some data (it comes from the lesson's setup). Click **Run** to see it: columns `A:C` hold `Item`, `Price` and `Qty` for a notebook and a pen.
=== task
The sheet holds:

| | A | B | C |
|---|---|---|---|
| 1 | Item | Price | Qty |
| 2 | Notebook | 3.5 | 4 |
| 3 | Pen | 1.25 | 10 |

1. Put the header `Total` in `D1`.
2. In `D2`, multiply the notebook's price by its quantity.
3. In `D3`, do the same for the pen.
4. In `D4`, add `D2` and `D3` to get the order total.

Use cell references, not typed numbers.
=== hint
`D2: =B2*C2` and `D4: =D2+D3`. Every formula starts with `=`.
=== setup
A1: Item | Price | Qty
A2: Notebook | 3.5 | 4
A3: Pen | 1.25 | 10
=== starter
# The data in A1:C3 is already on the sheet. Click Run to see it.
# Add the Total column below.
D1: Total
=== solution
D1: Total
D2: =B2*C2
D3: =B3*C3
D4: =D2+D3
=== tests
expr | D1 holds the header Total | $value("D1") === "Total"
expr | D2 calculates 3.5 x 4 = 14 | $near("D2", 14)
expr | D3 calculates 1.25 x 10 = 12.5 | $near("D3", 12.5)
expr | D4 adds the two line totals (26.5) | $near("D4", 26.5)
expr | D2 and D3 are formulas that reference the price and quantity cells | /B2/.test($formula("D2") || "") && /C2/.test($formula("D2") || "") && /B3/.test($formula("D3") || "") && /C3/.test($formula("D3") || "")
expr | D4 is a formula that references D2 and D3 | /D2/.test($formula("D4") || "") && /D3/.test($formula("D4") || "")
