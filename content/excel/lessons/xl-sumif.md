---
title: SUMIF and AVERAGEIF
kind: theory_practice
xp: 10
---
=== theory
`SUMIF` adds the numbers whose row meets a condition:

```text
=SUMIF(range, criteria, [sum_range])
=SUMIF(B2:B9, "North", D2:D9)    total of D where B is North
=SUMIF(D2:D9, ">500")            no sum_range: adds the matching cells themselves
```

`AVERAGEIF` takes the same arguments and averages instead.

The criteria can be a cell: `=SUMIF(B2:B9, F2, D2:D9)`. That is how you build a summary table: list the categories in one column and fill the formula down. When you fill, **lock the data ranges** with `$` (`$B$2:$B$9`), otherwise they slide down with each row and miss data at the top.
=== task
The sheet is a sales log (`Date`, `Region`, `Rep`, `Amount` in A to D, rows 2 to 9). Regions are listed in `F2:F4`.
1. Header `Total` in `G1`; fill `G2:G4` with the total amount for each region in column F.
2. Header `Average` in `H1`; fill `H2:H4` with the average amount for each region.
3. `G6`: the total of all sales above 500.
=== hint
`G2:G4: =SUMIF($B$2:$B$9,F2,$D$2:$D$9)` and `H2:H4: =AVERAGEIF($B$2:$B$9,F2,$D$2:$D$9)`.
=== setup
A1: Date | Region | Rep | Amount
A2: 2024-01-03 | South | Ben | 610
A3: 2024-01-05 | North | Ana | 420
A4: 2024-01-09 | North | Cara | 380
A5: 2024-01-12 | West | Dev | 900
A6: 2024-01-15 | South | Ben | 150
A7: 2024-01-18 | North | Ana | 700
A8: 2024-01-22 | West | Eli | 260
A9: 2024-01-25 | South | Cara | 540
F1: Region
F2: North
F3: South
F4: West
F6: Sales over 500
=== starter
G1: Total
H1: Average
# The ranges slide down when filled: South comes out wrong
G2:G4: =SUMIF(B2:B9,F2,D2:D9)
=== solution
G1: Total
G2:G4: =SUMIF($B$2:$B$9,F2,$D$2:$D$9)
H1: Average
H2:H4: =AVERAGEIF($B$2:$B$9,F2,$D$2:$D$9)
G6: =SUMIF(D2:D9,">500")
=== tests
expr | Region totals are 1500, 1300 and 1160 | JSON.stringify($values("G2:G4")) === "[1500,1300,1160]"
expr | Region averages are 500, 433.33 and 580 | $near("H2", 500) && $near("H3", 1300 / 3) && $near("H4", 580)
expr | Averages use AVERAGEIF | /^=AVERAGEIF\(/.test($formula("H4") || "")
expr | G6 totals the sales above 500 (2750) | $value("G6") === 2750 && /SUMIF\(/.test($formula("G6") || "")
