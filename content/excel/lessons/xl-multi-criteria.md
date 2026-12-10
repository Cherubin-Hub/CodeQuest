---
title: SUMIFS, COUNTIFS, and AVERAGEIFS
kind: theory_practice
xp: 10
---
=== theory
The `...IFS` versions accept several conditions, and a row only counts when **all** of them are met:

```text
=SUMIFS(sum_range, criteria_range1, criteria1, criteria_range2, criteria2, ...)
=COUNTIFS(criteria_range1, criteria1, ...)
=AVERAGEIFS(average_range, criteria_range1, criteria1, ...)
```

Careful: in `SUMIFS` and `AVERAGEIFS` the range to add comes **first**, while in `SUMIF` it comes last. All ranges must be the same size.

Dates are numbers, so date conditions are number comparisons. Build the criteria with `&` and `DATE(year, month, day)`:

```text
=SUMIFS(E2:E9, A2:A9, ">="&DATE(2024,2,15))
```
=== task
The sheet is a February sales log: `Date` (A), `Region` (B), `Product` (C), `Units` (D), `Revenue` (E), rows 2 to 9. Next to the labels in column G, write:
1. `H1`: revenue from **North** region **Laptop** sales.
2. `H2`: how many **Phone** sales had **2 or more** units.
3. `H3`: the average revenue of North region sales.
4. `H4`: revenue from sales on or after February 15, 2024.
=== hint
`=SUMIFS(E2:E9,B2:B9,"North",C2:C9,"Laptop")`, `=COUNTIFS(C2:C9,"Phone",D2:D9,">=2")`.
=== setup
A1: Date | Region | Product | Units | Revenue
A2: 2024-02-01 | North | Laptop | 3 | 2700
A3: 2024-02-03 | South | Phone | 5 | 2500
A4: 2024-02-07 | North | Phone | 2 | 1000
A5: 2024-02-10 | West | Laptop | 1 | 900
A6: 2024-02-14 | North | Laptop | 4 | 3600
A7: 2024-02-18 | South | Laptop | 2 | 1800
A8: 2024-02-21 | West | Phone | 6 | 3000
A9: 2024-02-27 | North | Phone | 1 | 500
G1: North laptop revenue
G2: Phone sales with 2+ units
G3: Average North revenue
G4: Revenue from Feb 15
=== starter
# Only one condition so far: this adds every North sale
H1: =SUMIF(B2:B9,"North",E2:E9)
=== solution
H1: =SUMIFS(E2:E9,B2:B9,"North",C2:C9,"Laptop")
H2: =COUNTIFS(C2:C9,"Phone",D2:D9,">=2")
H3: =AVERAGEIFS(E2:E9,B2:B9,"North")
H4: =SUMIFS(E2:E9,A2:A9,">="&DATE(2024,2,15))
=== tests
expr | H1 is the North laptop revenue (6300) | $value("H1") === 6300
expr | H1 uses SUMIFS | /^=SUMIFS\(/.test($formula("H1") || "")
expr | H2 counts 3 phone sales with 2+ units | $value("H2") === 3 && /COUNTIFS\(/.test($formula("H2") || "")
expr | H3 averages North revenue (1950) | $value("H3") === 1950
expr | H4 adds revenue from Feb 15 onward (5300) | $value("H4") === 5300
expr | H4 builds the date with DATE | /DATE\(2024,\s*2,\s*15\)/.test($formula("H4") || "")
