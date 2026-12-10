---
title: Recap: A Cafe Receipt
kind: mastery
xp: 25
gems: 5
---
=== theory
Time to combine values, references and operator order into a complete mini workbook. A good sheet keeps **inputs** (prices, quantities, rates) in their own cells and calculates everything else with formulas, so one change updates the whole receipt.

A common layout:
- one row per item with a **line total** = price x quantity,
- a **subtotal** that adds the line totals,
- **tax** = subtotal x tax rate,
- a **total** = subtotal + tax.
=== task
The sheet holds a cafe order:

| | A | B | C | D |
|---|---|---|---|---|
| 1 | Item | Price | Qty | Line total |
| 2 | Coffee | 3.5 | 2 | |
| 3 | Bagel | 2.25 | 3 | |
| 4 | Juice | 4 | 1 | |
| 6 | Subtotal | | | |
| 7 | Tax | 8% | | |
| 8 | Total | | | |

1. `D2`, `D3`, `D4`: each line total (price x quantity).
2. `D6`: the subtotal (add the three line totals).
3. `D7`: the tax, the subtotal times the rate in `B7`.
4. `D8`: the total, subtotal plus tax.

Every result must be a formula built from cell references.
=== hint
`D7: =D6*B7` and `D8: =D6+D7`. The rate in `B7` is already the number 0.08.
=== setup
A1: Item | Price | Qty | Line total
A2: Coffee | 3.5 | 2
A3: Bagel | 2.25 | 3
A4: Juice | 4 | 1
A6: Subtotal
A7: Tax | 8%
A8: Total
=== starter
# Line totals
D2: =B2*C2

# Subtotal, tax and total
=== solution
# Line totals
D2: =B2*C2
D3: =B3*C3
D4: =B4*C4

# Subtotal, tax and total
D6: =D2+D3+D4
D7: =D6*B7
D8: =D6+D7
=== tests
expr | Line totals are 7, 6.75 and 4 | $near("D2", 7) && $near("D3", 6.75) && $near("D4", 4)
expr | Subtotal is 17.75 | $near("D6", 17.75)
expr | Tax is 8% of the subtotal (1.42) | $near("D7", 1.42)
expr | Total is 19.17 | $near("D8", 19.17)
expr | Tax uses the rate cell B7 instead of a typed rate | /B7/.test($formula("D7") || "")
expr | Total is calculated from D6 and D7 | /D6/.test($formula("D8") || "") && /D7/.test($formula("D8") || "")
