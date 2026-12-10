---
title: Mastery: Sales Summary by Rep
kind: mastery
xp: 25
gems: 5
---
=== theory
A **summary table** is a few rows of `COUNTIF` / `SUMIF` / `COUNTIFS` formulas, one per category, filled down. It is what a PivotTable produces automatically (PivotTables are covered in the Intermediate course), but building one by hand teaches you exactly what each number means.

A good habit: add a **check total**. The sum of the summary must equal the sum of the raw data; if it doesn't, a category is missing or a range is wrong.
=== task
The sheet lists nine deals (`Rep`, `Region`, `Product`, `Amount` in A to D, rows 2 to 10). Reps are listed in `F2:F4` (Cara, Ana, Ben). Fill each column for rows 2 to 4, locking the data ranges:
1. `G` (Deals): how many deals the rep closed.
2. `H` (Total): the rep's total amount.
3. `I` (Average): the rep's average deal amount.
4. `J` (Big deals): how many of the rep's deals are 1000 or more.
5. `H6`: the sum of `H2:H4` (the check total).
=== hint
`J2:J4: =COUNTIFS($A$2:$A$10,F2,$D$2:$D$10,">=1000")`.
=== setup
A1: Rep | Region | Product | Amount
A2: Ana | North | Laptop | 1200
A3: Ben | South | Phone | 450
A4: Cara | North | Tablet | 1800
A5: Ana | West | Phone | 300
A6: Ben | South | Laptop | 1500
A7: Ana | North | Tablet | 950
A8: Cara | West | Laptop | 1100
A9: Ben | North | Phone | 600
A10: Cara | South | Phone | 200
F1: Rep | Deals | Total | Average | Big deals
F2: Cara
F3: Ana
F4: Ben
F6: Check total
=== starter
G2:G4: =COUNTIF(A2:A10,F2)
=== solution
G2:G4: =COUNTIF($A$2:$A$10,F2)
H2:H4: =SUMIF($A$2:$A$10,F2,$D$2:$D$10)
I2:I4: =AVERAGEIF($A$2:$A$10,F2,$D$2:$D$10)
J2:J4: =COUNTIFS($A$2:$A$10,F2,$D$2:$D$10,">=1000")
H6: =SUM(H2:H4)
=== tests
expr | Each rep closed 3 deals | JSON.stringify($values("G2:G4")) === "[3,3,3]"
expr | Totals are Cara 3100, Ana 2450, Ben 2550 | JSON.stringify($values("H2:H4")) === "[3100,2450,2550]"
expr | Averages are 1033.33, 816.67 and 850 | $near("I2", 3100 / 3) && $near("I3", 2450 / 3) && $near("I4", 850)
expr | Big deals are 2, 1 and 1 | JSON.stringify($values("J2:J4")) === "[2,1,1]"
expr | Big deals use COUNTIFS | /^=COUNTIFS\(/.test($formula("J4") || "")
expr | The check total matches the raw data (8100) | $value("H6") === 8100 && $eval("=SUM(D2:D10)") === 8100
