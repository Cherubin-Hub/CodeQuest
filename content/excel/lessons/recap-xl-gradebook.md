---
title: Recap: Class Gradebook
kind: mastery
xp: 25
gems: 5
---
=== theory
Functions can be **nested**: the result of one becomes an argument of another. `=ROUND(AVERAGE(B2:D2), 1)` first averages the row, then rounds that average to one decimal. Combined with the fill handle, one nested formula handles a whole table.

Remember that `AVERAGE` skips empty cells, so a student with a missing test is averaged over the tests they took.
=== task
The sheet holds three test scores (`B:D`) for five students (rows 2 to 6). Ben missed Test 3 (empty).
1. Header `Average` in `E1`; fill `E2:E6` with each student's average rounded to **1** decimal.
2. Header `Best` in `F1`; fill `F2:F6` with each student's highest score.
3. `B8`: the top average (the highest value in `E2:E6`).
4. `B9`: how many scores were entered in the whole block `B2:D6`.
=== hint
`E2:E6: =ROUND(AVERAGE(B2:D2),1)`, `F2:F6: =MAX(B2:D2)`, `B9: =COUNT(B2:D6)`.
=== setup
A1: Student | Test 1 | Test 2 | Test 3
A2: Ana | 78 | 85 | 91
A3: Ben | 62 | 70
A4: Cara | 95 | 88 | 92
A5: Dev | 55 | 67 | 72
A6: Eli | 83 | 79 | 90
A8: Top average
A9: Scores entered
=== starter
E1: Average
F1: Best
=== solution
E1: Average
E2:E6: =ROUND(AVERAGE(B2:D2),1)
F1: Best
F2:F6: =MAX(B2:D2)
B8: =MAX(E2:E6)
B9: =COUNT(B2:D6)
=== tests
expr | Averages are rounded to one decimal | JSON.stringify($values("E2:E6")) === "[84.7,66,91.7,64.7,84]"
expr | Averages use ROUND around AVERAGE | /ROUND\(AVERAGE\(/.test($formula("E6") || "")
expr | Best scores are 91, 70, 95, 72 and 90 | JSON.stringify($values("F2:F6")) === "[91,70,95,72,90]"
expr | B8 finds the top average (91.7) | $value("B8") === 91.7
expr | B9 counts the 14 entered scores | $value("B9") === 14
