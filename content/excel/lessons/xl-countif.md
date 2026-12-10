---
title: COUNTIF and Criteria
kind: theory_practice
xp: 10
---
=== theory
`COUNTIF(range, criteria)` counts the cells in a range that meet one condition. The **criteria** is usually text in quotes:

| Criteria | Counts cells that... |
|---|---|
| `"Done"` | equal Done (case doesn't matter) |
| `"<>Done"` | are not Done (empty cells included) |
| `">=5"` | hold a number of at least 5 |
| `"A*"` | start with A (`*` = any characters) |
| `"*report*"` | contain "report" anywhere |
| `"?at"` | three letters ending in "at" (`?` = exactly one character) |

To use a value from a cell, join the operator with `&`: `=COUNTIF(D2:D9, ">"&G8)`.
=== task
The sheet is a task list: `Task` (A), `Owner` (B), `Status` (C) and `Hours` (D), rows 2 to 9. Next to the labels in column F, write:
1. `G1`: how many tasks are `Done`.
2. `G2`: how many tasks are **not** `Done`.
3. `G3`: how many tasks have 5 or more hours.
4. `G4`: how many tasks belong to an owner whose name starts with `A`.
5. `G5`: how many task names contain the word `report`.
=== hint
`=COUNTIF(C2:C9,"Done")`, `"<>Done"`, `">=5"`, `"A*"`, `"*report*"`.
=== setup
A1: Task | Owner | Status | Hours
A2: Write report | Ana | Done | 6
A3: Fix login | Ben | In progress | 3
A4: Review budget | Alex | Done | 2
A5: Plan sprint | Cara | To do | 4.5
A6: Update report template | Ana | In progress | 4
A7: Email client | Ben | In progress | 1
A8: Design logo | Cara | To do | 4
A9: Monthly report | Ana | Done | 9
F1: Done
F2: Not done
F3: 5+ hours
F4: Owner starts with A
F5: Report tasks
=== starter
G1: =COUNTIF(C2:C9,"Done")
=== solution
G1: =COUNTIF(C2:C9,"Done")
G2: =COUNTIF(C2:C9,"<>Done")
G3: =COUNTIF(D2:D9,">=5")
G4: =COUNTIF(B2:B9,"A*")
G5: =COUNTIF(A2:A9,"*report*")
=== tests
expr | G1 counts 3 Done tasks | $value("G1") === 3
expr | G2 counts 5 tasks that are not Done | $value("G2") === 5
expr | G3 counts 2 tasks with 5+ hours | $value("G3") === 2
expr | G4 counts 4 tasks owned by names starting with A | $value("G4") === 4
expr | G5 counts 3 report tasks | $value("G5") === 3
expr | Every answer uses COUNTIF | ["G2","G3","G4","G5"].every(function (a) { return /^=COUNTIF\(/.test($formula(a) || ""); })
