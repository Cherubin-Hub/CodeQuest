---
title: Final Challenge: Inventory Dashboard
kind: mastery
xp: 25
gems: 5
---
=== theory
An inventory sheet answers three questions: what is the stock worth, what needs reordering, and how does each category look? Row formulas (value, status) feed a category summary (`SUMIF`, `COUNTIFS`) and a live action list (`FILTER`) that updates itself as stock changes.
=== task
The sheet lists seven items: `SKU`, `Item`, `Category`, `Stock`, `Reorder at`, `Unit cost` (A to F, rows 2 to 8).
1. `G2:G8` (Value): stock x unit cost.
2. `H2:H8` (Status): `Out` when stock is 0, `Reorder` when stock is at or below the reorder level, otherwise `OK`.
3. Category summary for the categories in `J2:J4`: `K2:K4` the total stock value, `L2:L4` how many items in the category are **not** `OK`.
4. `J7`: one `FILTER` formula listing the items whose status is not `OK` (show `None` if there are none).
=== hint
`H2:H8: =IF(D2=0,"Out",IF(D2<=E2,"Reorder","OK"))` and `L2:L4: =COUNTIFS($C$2:$C$8,J2,$H$2:$H$8,"<>OK")`.
=== setup
A1: SKU | Item | Category | Stock | Reorder at | Unit cost | Value | Status
A2: T-1 | Hammer | Tools | 14 | 5 | 8.5
A3: T-2 | Wrench | Tools | 3 | 4 | 11
A4: P-1 | White paint | Paint | 0 | 6 | 22
A5: P-2 | Brush | Paint | 25 | 10 | 3.2
A6: G-1 | Hose | Garden | 6 | 6 | 18
A7: G-2 | Shovel | Garden | 9 | 3 | 15.5
A8: T-3 | Pliers | Tools | 2 | 5 | 7.25
J1: Category | Value | Needs action
J2: Tools
J3: Paint
J4: Garden
J6: Action list
=== starter
G2:G8: =D2*F2
=== solution
G2:G8: =D2*F2
H2:H8: =IF(D2=0,"Out",IF(D2<=E2,"Reorder","OK"))
K2:K4: =SUMIF($C$2:$C$8,J2,$G$2:$G$8)
L2:L4: =COUNTIFS($C$2:$C$8,J2,$H$2:$H$8,"<>OK")
J7: =FILTER(B2:B8,H2:H8<>"OK","None")
=== tests
expr | Stock values are calculated | JSON.stringify($values("G2:G8")) === "[119,33,0,80,108,139.5,14.5]"
expr | Statuses are OK, Reorder, Out, OK, Reorder, OK, Reorder | JSON.stringify($values("H2:H8")) === JSON.stringify(["OK","Reorder","Out","OK","Reorder","OK","Reorder"])
expr | Category values are 166.5, 80, 247.5 | JSON.stringify($values("K2:K4")) === "[166.5,80,247.5]"
expr | Items needing action per category are 2, 1, 1 | JSON.stringify($values("L2:L4")) === "[2,1,1]"
expr | J7 spills Wrench, White paint, Hose, Pliers | JSON.stringify($values("J7:J11")) === JSON.stringify(["Wrench","White paint","Hose","Pliers",null]) && /^=FILTER\(/.test($formula("J7") || "")
