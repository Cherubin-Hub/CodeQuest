---
title: Dynamic Arrays: FILTER, SORT, UNIQUE
kind: theory_practice
xp: 10
---
=== theory
In Microsoft 365 (and Excel 2021) one formula can return **many values**. They **spill** into the cells below and to the right, and only the top-left cell holds the formula:

| Formula | Spills |
|---|---|
| `=UNIQUE(B2:B7)` | each distinct value once |
| `=SORT(A2:C7, 3, -1)` | the table sorted by its 3rd column, descending (`1` = ascending) |
| `=FILTER(A2:A7, C2:C7>=60000)` | only the rows where the condition is TRUE |
| `=SORTBY(A2:A7, C2:C7, -1)` | names ordered by another column |
| `=SEQUENCE(5)` | 1, 2, 3, 4, 5 |

`FILTER` returns `#CALC!` when nothing matches; give it a third argument such as `"None"` to show instead.

If something is in the way of the spill, the formula shows `#SPILL!`; clear the blocking cells. To refer to a whole spilled result, put `#` after the top-left cell: `=ROWS(H2#)` counts the rows of whatever `H2` spilled.
=== task
The sheet lists six employees: `Name` (A), `Dept` (B), `Salary` (C), rows 2 to 7.
1. `F2`: one formula listing each department once.
2. `H2`: one formula listing the names of employees earning 60000 or more.
3. `J2`: one formula returning the whole table `A2:C7` sorted by salary, highest first.
4. `F9`: the number of names spilled by `H2`, using a spill reference.
=== hint
`=UNIQUE(B2:B7)`, `=FILTER(A2:A7,C2:C7>=60000)`, `=SORT(A2:C7,3,-1)` and `=ROWS(H2#)`.
=== setup
A1: Name | Dept | Salary
A2: Liam | Sales | 52000
A3: Maya | IT | 61000
A4: Noah | HR | 48000
A5: Olivia | IT | 67000
A6: Pablo | Sales | 55000
A7: Quinn | IT | 59000
F1: Departments
H1: High earners
J1: Sorted by salary
F8: High earner count
=== starter
F2: =B2
=== solution
F2: =UNIQUE(B2:B7)
H2: =FILTER(A2:A7,C2:C7>=60000)
J2: =SORT(A2:C7,3,-1)
F9: =ROWS(H2#)
=== tests
expr | F2 spills Sales, IT, HR | JSON.stringify($values("F2:F5")) === JSON.stringify(["Sales","IT","HR",null])
expr | F2 is one UNIQUE formula (F3 is spilled, not typed) | /^=UNIQUE\(/.test($formula("F2") || "") && $formula("F3") === null
expr | H2 spills Maya and Olivia | JSON.stringify($values("H2:H4")) === JSON.stringify(["Maya","Olivia",null]) && /^=FILTER\(/.test($formula("H2") || "")
expr | J2 spills the table sorted by salary | JSON.stringify($values("J2:J7")) === JSON.stringify(["Olivia","Maya","Quinn","Pablo","Liam","Noah"]) && $value("L2") === 67000 && $value("L7") === 48000
expr | J2 uses SORT | /^=SORT\(/.test($formula("J2") || "")
expr | F9 counts the spilled names with H2# | $value("F9") === 2 && /H2#/.test($formula("F9") || "")
