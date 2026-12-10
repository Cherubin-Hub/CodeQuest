---
title: SUM and AVERAGE
kind: theory_practice
xp: 10
---
=== theory
A **function** is a built-in calculation. You write its name, then its **arguments** in parentheses, separated by commas:

```text
=SUM(B2:B5)          adds every number in B2 to B5
=SUM(B2:B5, D2)      several arguments are fine
=AVERAGE(B2:B5)      sum divided by how many numbers there are
```

`B2:B5` is a **range**: every cell from `B2` to `B5`. A range can be a block too: `B2:D5` is 3 columns x 4 rows. In Excel you can press **Alt + =** (AutoSum) to insert a `SUM` of the cells above.

Good to know:
- `SUM` and `AVERAGE` ignore text and empty cells inside a range. An empty cell is *not* counted as 0 by `AVERAGE`.
- Prefer `=SUM(B2:B5)` over `=B2+B3+B4+B5`: it is shorter and keeps working if you insert rows inside the range.
=== task
The sheet holds four months of expenses: `Rent`, `Food` and `Transport` in columns B to D, January to April in rows 2 to 5.
1. Row 6 (`Total`): fill `B6:D6` with the `SUM` of each column.
2. Header `Total` in `E1`, then fill `E2:E5` with the `SUM` of each month's row (`B` to `D`).
3. Row 7 (`Average`): fill `B7:D7` with the `AVERAGE` of each column.
=== hint
`B6:D6: =SUM(B2:B5)`, `E2:E5: =SUM(B2:D2)`, `B7:D7: =AVERAGE(B2:B5)`.
=== setup
A1: Month | Rent | Food | Transport
A2: Jan | 1200 | 340 | 85
A3: Feb | 1200 | 310 | 92
A4: Mar | 1200 | 365 | 78
A5: Apr | 1250 | 298 | 101
A6: Total
A7: Average
=== starter
# Column totals in row 6, monthly totals in column E, averages in row 7
B6: =B2+B3+B4+B5
=== solution
B6:D6: =SUM(B2:B5)
E1: Total
E2:E5: =SUM(B2:D2)
B7:D7: =AVERAGE(B2:B5)
=== tests
expr | Column totals are 4850, 1313 and 356 | $value("B6") === 4850 && $value("C6") === 1313 && $value("D6") === 356
expr | Monthly totals are 1625, 1602, 1643 and 1649 | JSON.stringify($values("E2:E5")) === "[1625,1602,1643,1649]"
expr | Averages are 1212.5, 328.25 and 89 | $near("B7", 1212.5) && $near("C7", 328.25) && $near("D7", 89)
expr | Totals use the SUM function | /^=SUM\(/.test($formula("D6") || "") && /^=SUM\(/.test($formula("E5") || "")
expr | Averages use the AVERAGE function | /^=AVERAGE\(/.test($formula("D7") || "")
expr | E1 holds the header Total | $value("E1") === "Total"
