---
title: MIN, MAX, and the COUNT Family
kind: theory_practice
xp: 10
---
=== theory
More everyday functions that take a range:

| Function | Returns |
|---|---|
| `MAX(range)` | the largest number |
| `MIN(range)` | the smallest number |
| `COUNT(range)` | how many cells contain **numbers** |
| `COUNTA(range)` | how many cells are **not empty** (numbers, text, anything) |
| `COUNTBLANK(range)` | how many cells are **empty** |

The difference between `COUNT` and `COUNTA` matters with messy data. If a score column contains the text `absent`, `COUNT` skips it (it is not a number) but `COUNTA` counts it (the cell is not empty). Like `SUM`, `MIN` and `MAX` ignore text in a range.
=== task
The sheet lists six students (`A2:A7`) and their scores (`B2:B7`). One score says `absent` and one is empty. Next to the labels in column D, write:
1. `E1`: the highest score.
2. `E2`: the lowest score.
3. `E3`: how many numeric scores were entered.
4. `E4`: how many students are listed (count the names).
5. `E5`: how many scores are missing (empty cells).
6. `E6`: the spread, highest minus lowest (reference `E1` and `E2`).
=== hint
`=MAX(B2:B7)`, `=MIN(B2:B7)`, `=COUNT(B2:B7)`, `=COUNTA(A2:A7)`, `=COUNTBLANK(B2:B7)`, `=E1-E2`.
=== setup
A1: Student | Score
A2: Ana | 88
A3: Ben | absent
A4: Cara | 92
A5: Dev
A6: Eli | 75
A7: Fay | 61
D1: Highest
D2: Lowest
D3: Scores entered
D4: Students listed
D5: Missing
D6: Spread
=== starter
E1: =MAX(B2:B7)
=== solution
E1: =MAX(B2:B7)
E2: =MIN(B2:B7)
E3: =COUNT(B2:B7)
E4: =COUNTA(A2:A7)
E5: =COUNTBLANK(B2:B7)
E6: =E1-E2
=== tests
expr | E1 finds the highest score (92) | $value("E1") === 92
expr | E2 finds the lowest score (61) | $value("E2") === 61
expr | E3 counts only the numeric scores (4) | $value("E3") === 4 && /COUNT\(/.test($formula("E3") || "")
expr | E4 counts the six names | $value("E4") === 6 && /COUNTA\(/.test($formula("E4") || "")
expr | E5 counts the one empty score | $value("E5") === 1 && /COUNTBLANK\(/.test($formula("E5") || "")
expr | E6 is the spread (31) calculated from E1 and E2 | $value("E6") === 31 && /E1/.test($formula("E6") || "")
