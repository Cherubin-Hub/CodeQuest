---
title: XLOOKUP
kind: theory_practice
xp: 10
---
=== theory
`XLOOKUP` (Excel 2021 and Microsoft 365) is the modern replacement for `VLOOKUP`:

```text
=XLOOKUP(lookup_value, lookup_array, return_array, [if_not_found], [match_mode], [search_mode])
```

- You pass the column to search and the column to return separately, so the result can be **to the left** of the key.
- It is an **exact** match by default; no `FALSE` to remember.
- `if_not_found` replaces `#N/A` with your own message.
- `match_mode` `-1` means "exact or next smaller" (like approximate `VLOOKUP`), `1` means "exact or next larger".
- If `return_array` has several columns, `XLOOKUP` returns the whole row and it **spills** into the cells to the right.
=== task
The employee table is in `A1:D6` (`ID`, `Name`, `Dept`, `Salary`). `G1` holds the ID to find (1003).
1. `G2`: the name for the ID in `G1`.
2. `G3`: the salary for the ID in `G1`.
3. `G4`: the ID of the employee named `Maya` (look up by name, return the ID to the left).
4. `G5`: the name for ID `9999`, showing `Not found` instead of an error.
5. `G7`: one `XLOOKUP` that returns name, department and salary for `G1` (it spills into `G7:I7`).
=== hint
`G4: =XLOOKUP("Maya",B2:B6,A2:A6)` and `G7: =XLOOKUP(G1,A2:A6,B2:D6)`.
=== setup
A1: ID | Name | Dept | Salary
A2: 1001 | Liam | Sales | 52000
A3: 1002 | Maya | IT | 61000
A4: 1003 | Noah | HR | 48000
A5: 1004 | Olivia | IT | 67000
A6: 1005 | Pablo | Sales | 55000
F1: Find ID | 1003
F2: Name
F3: Salary
F4: ID of Maya
F5: ID 9999
F7: Whole row
=== starter
G2: =VLOOKUP(G1,A2:D6,2,FALSE)
=== solution
G2: =XLOOKUP(G1,A2:A6,B2:B6)
G3: =XLOOKUP(G1,A2:A6,D2:D6)
G4: =XLOOKUP("Maya",B2:B6,A2:A6)
G5: =XLOOKUP(9999,A2:A6,B2:B6,"Not found")
G7: =XLOOKUP(G1,A2:A6,B2:D6)
=== tests
expr | G2 finds Noah | $value("G2") === "Noah"
expr | G3 finds 48000 | $value("G3") === 48000
expr | G4 looks left and finds 1002 | $value("G4") === 1002
expr | G5 shows Not found | $value("G5") === "Not found"
expr | G7 spills Noah, HR, 48000 across G7:I7 | JSON.stringify($values("G7:I7")) === JSON.stringify(["Noah","HR",48000]) && $formula("H7") === null
expr | All lookups use XLOOKUP | ["G2","G3","G4","G5","G7"].every(function (a) { return /^=XLOOKUP\(/.test($formula(a) || ""); })
