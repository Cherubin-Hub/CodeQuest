---
title: Mastery: A Price Grid with Mixed References
kind: mastery
xp: 25
gems: 5
---
=== theory
A **mixed reference** locks only one part: `$A2` keeps column A but lets the row move; `B$1` keeps row 1 but lets the column move. That is exactly what you need for a two-way table, where every cell combines a value from its **row header** and its **column header**:

```text
B2:E6: =$A2*B$1
```

One formula, filled across a whole block. In `D5` it becomes `=$A5*D$1`: still column A for the quantity, still row 1 for the price. Add an absolute reference (`$H$1`) for a single setting that every cell shares.
=== task
The sheet has quantities in `A2:A6` (1, 5, 10, 25, 50), unit prices in `B1:E1` (2, 3.5, 4.25, 10) and a bulk discount of 10% in `H1`.

Fill the whole block `B2:E6` with **one** formula: quantity x unit price x (1 - discount). Use a mixed reference for the quantity column, a mixed reference for the price row, and an absolute reference for the discount.
=== hint
Start from `B2` and lock what must not move: `=$A2*B$1*(1-$H$1)`.
=== setup
A1: Qty \ Price | 2 | 3.5 | 4.25 | 10
A2: 1
A3: 5
A4: 10
A5: 25
A6: 50
G1: Discount | 10%
=== starter
# One formula for the whole block. This version breaks when filled.
B2:E6: =A2*B1*(1-H1)
=== solution
B2:E6: =$A2*B$1*(1-$H$1)
=== tests
expr | B2 = 1 x 2 x 0.9 = 1.8 | $near("B2", 1.8)
expr | C4 = 10 x 3.5 x 0.9 = 31.5 | $near("C4", 31.5)
expr | D3 = 5 x 4.25 x 0.9 = 19.125 | $near("D3", 19.125)
expr | E6 = 50 x 10 x 0.9 = 450 | $near("E6", 450)
expr | Every cell of B2:E6 is filled correctly | (function(){ var q=[1,5,10,25,50], p=[2,3.5,4.25,10], v=$values("B2:E6"); for (var r=0;r<5;r++) for (var c=0;c<4;c++) if (Math.abs(v[r*4+c]-q[r]*p[c]*0.9)>1e-9) return false; return true; })()
expr | E6 uses $A6, E$1 and $H$1 | /\$A6/.test($formula("E6") || "") && /E\$1/.test($formula("E6") || "") && /\$H\$1/.test($formula("E6") || "")
