---
title: Final Project: Quarterly Sales Report
kind: project
xp: 100
gems: 25
---
=== theory
Bring everything from **Excel Fundamentals** together in a two-part workbook:
- On the `Data` sheet, add **helper columns** next to the raw sales log (revenue and month), filled down with relative references.
- On a new `Report` sheet, build a summary that reads the data across sheets with `SUMIF`/`COUNTIF`/`SUMIFS`, looks up targets with `XLOOKUP`, judges each rep with nested `IF`, finds the best rep with `INDEX`/`MATCH`, and presents the result with `TEXT`.

Plan before you type: decide which cells are inputs, lock every data range you fill, and check your totals against the raw data.
=== task
The workbook has a `Data` sheet (Q1 sales log in `A1:F13`: `Date`, `Rep`, `Region`, `Product`, `Units`, `Unit price`) and a `Targets` sheet (`Rep`, `Target` in `A1:B4`). Requirements:
1. **Data helpers**: on `Data`, header `Revenue` in `G1` and `G2:G13` = units x unit price; header `Month` in `H1` and `H2:H13` = the date's short month name (`Jan`) using `TEXT`.
2. **Report layout**: create a `Report` sheet with the title `Sales Report` in `A1` and the headers `Rep | Revenue | Deals | Avg deal | Target | % of target | Status` in `A3:G3`; reps `Ana`, `Ben`, `Cara` in `A4:A6`.
3. **Per-rep numbers** (rows 4 to 6): `B` revenue with `SUMIF` on `Data`, `C` number of deals with `COUNTIF`, `D` average deal rounded to 2 decimals.
4. **Targets**: `E` the rep's target from the `Targets` sheet with `XLOOKUP`; `F` revenue / target.
5. **Status**: `G` shows `Hit` when % of target is at least 1, `Close` when at least 0.8, otherwise `Miss`.
6. **Totals and insights**: `B8` total revenue of the whole `Data` sheet; `B9` the best rep's name (`INDEX` + `MATCH` on the highest revenue); `B10` March revenue (`SUMIFS` with `DATE` criteria); `B11` the product of the single biggest sale (`XLOOKUP` on the max revenue); `B12` the headline `Total: $20,710` built with `TEXT`.
=== hint
Start your file with `[Data]` for the helper columns, then `[Report]`. Lock the data ranges: `=SUMIF(Data!$B$2:$B$13,A4,Data!$G$2:$G$13)`. For March: `">="&DATE(2024,3,1)` and `"<"&DATE(2024,4,1)`.
=== setup
[Data]
A1: Date | Rep | Region | Product | Units | Unit price
A2: 2024-01-08 | Ana | North | Laptop | 2 | 950
A3: 2024-01-15 | Ben | South | Phone | 5 | 420
A4: 2024-01-22 | Cara | West | Tablet | 3 | 380
A5: 2024-02-03 | Ana | North | Phone | 4 | 420
A6: 2024-02-11 | Ben | South | Laptop | 1 | 950
A7: 2024-02-19 | Cara | West | Laptop | 2 | 950
A8: 2024-02-26 | Ana | North | Tablet | 6 | 380
A9: 2024-03-04 | Ben | South | Tablet | 2 | 380
A10: 2024-03-12 | Cara | West | Phone | 7 | 420
A11: 2024-03-18 | Ana | North | Laptop | 3 | 950
A12: 2024-03-25 | Ben | South | Phone | 3 | 420
A13: 2024-03-29 | Cara | West | Laptop | 1 | 950
[Targets]
A1: Rep | Target
A2: Ana | 8000
A3: Ben | 6000
A4: Cara | 9000
=== starter
[Data]
G1: Revenue
H1: Month

[Report]
A1: Sales Report
A3: Rep | Revenue | Deals | Avg deal | Target | % of target | Status
A4: Ana
A5: Ben
A6: Cara
A8: Total revenue
A9: Best rep
A10: March revenue
A11: Biggest sale product
A12: Headline
=== solution
[Data]
G1: Revenue
G2:G13: =E2*F2
H1: Month
H2:H13: =TEXT(A2,"mmm")

[Report]
A1: Sales Report
A3: Rep | Revenue | Deals | Avg deal | Target | % of target | Status
A4: Ana
A5: Ben
A6: Cara
B4:B6: =SUMIF(Data!$B$2:$B$13,A4,Data!$G$2:$G$13)
C4:C6: =COUNTIF(Data!$B$2:$B$13,A4)
D4:D6: =ROUND(B4/C4,2)
E4:E6: =XLOOKUP(A4,Targets!$A$2:$A$4,Targets!$B$2:$B$4)
F4:F6: =B4/E4
G4:G6: =IF(F4>=1,"Hit",IF(F4>=0.8,"Close","Miss"))
A8: Total revenue
B8: =SUM(Data!G2:G13)
A9: Best rep
B9: =INDEX(A4:A6,MATCH(MAX(B4:B6),B4:B6,0))
A10: March revenue
B10: =SUMIFS(Data!G2:G13,Data!A2:A13,">="&DATE(2024,3,1),Data!A2:A13,"<"&DATE(2024,4,1))
A11: Biggest sale product
B11: =XLOOKUP(MAX(Data!G2:G13),Data!G2:G13,Data!D2:D13)
A12: Headline
B12: ="Total: "&TEXT(B8,"$#,##0")
=== tests
expr | Requirement 1: Data!G2:G13 hold the revenue of every sale | JSON.stringify($values("Data!G2:G13")) === "[1900,2100,1140,1680,950,1900,2280,760,2940,2850,1260,950]" && $value("Data!G1") === "Revenue"
expr | Requirement 1: Data!H2:H13 hold short month names from TEXT | $value("Data!H2") === "Jan" && $value("Data!H7") === "Feb" && $value("Data!H13") === "Mar" && /TEXT\(/.test($formula("Data!H13") || "")
expr | Requirement 2: the Report sheet has its title, headers and reps | $sheets().indexOf("Report") >= 0 && $value("Report!A1") === "Sales Report" && JSON.stringify($values("Report!A3:G3")) === JSON.stringify(["Rep","Revenue","Deals","Avg deal","Target","% of target","Status"]) && JSON.stringify($values("Report!A4:A6")) === JSON.stringify(["Ana","Ben","Cara"])
expr | Requirement 3: revenue per rep with SUMIF (8710, 5070, 6930) | JSON.stringify($values("Report!B4:B6")) === "[8710,5070,6930]" && /^=SUMIF\(/.test($formula("Report!B6") || "")
expr | Requirement 3: deals per rep (4 each) and average deal (2177.5, 1267.5, 1732.5) | JSON.stringify($values("Report!C4:C6")) === "[4,4,4]" && JSON.stringify($values("Report!D4:D6")) === "[2177.5,1267.5,1732.5]"
expr | Requirement 4: targets come from the Targets sheet with XLOOKUP | JSON.stringify($values("Report!E4:E6")) === "[8000,6000,9000]" && /^=XLOOKUP\(.*Targets!/.test($formula("Report!E6") || "")
expr | Requirement 4: % of target is revenue / target | $near("Report!F4", 8710 / 8000) && $near("Report!F5", 5070 / 6000) && $near("Report!F6", 6930 / 9000)
expr | Requirement 5: statuses are Hit, Close, Miss | JSON.stringify($values("Report!G4:G6")) === JSON.stringify(["Hit","Close","Miss"])
expr | Requirement 6: total revenue is 20710 and matches the per-rep revenue | $value("Report!B8") === 20710 && $eval("=SUM(Report!B4:B6)") === 20710
expr | Requirement 6: best rep is Ana via INDEX and MATCH | $value("Report!B9") === "Ana" && /INDEX\(/.test($formula("Report!B9") || "") && /MATCH\(/.test($formula("Report!B9") || "")
expr | Requirement 6: March revenue is 8760 with SUMIFS | $value("Report!B10") === 8760 && /SUMIFS\(/.test($formula("Report!B10") || "")
expr | Requirement 6: the biggest single sale was a Phone | $value("Report!B11") === "Phone"
expr | Requirement 6: the headline reads Total: $20,710 | $value("Report!B12") === "Total: $20,710" && /TEXT\(/.test($formula("Report!B12") || "")
