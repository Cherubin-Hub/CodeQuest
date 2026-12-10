---
title: Dates Are Numbers
kind: theory_practice
xp: 10
---
=== theory
Excel stores a date as a **serial number**: the count of days since January 1, 1900 (which is day 1). January 1, 2024 is `45292`. The cell's date format only changes how that number is displayed.

Because dates are numbers, date math is ordinary arithmetic:

```text
=B2+30          30 days after B2
=D2-B2          days between two dates
```

Useful functions:

| Function | Returns |
|---|---|
| `DATE(2024, 3, 15)` | the serial for March 15, 2024 |
| `YEAR(d)`, `MONTH(d)`, `DAY(d)` | parts of a date |
| `EDATE(d, 3)` | the same day 3 months later |
| `EOMONTH(d, 0)` | the last day of that month |
| `TODAY()` | today's date (changes every day) |

Excel copies a date format into formulas like `=B2+30` and `=DATE(...)`, but `EDATE` and `EOMONTH` return plain serial numbers, so give those cells a Date format yourself. If a result such as a day count ever shows up as a strange date (`1/30/1900`), the value is right: change the cell's format to **General** or **Number**.
=== task
The sheet lists invoices with an `Issued` date (B) and payment `Terms` in days (C), rows 2 to 5. `B7` holds the "as of" date April 1, 2024.
1. `D2:D5` (Due): issued date + terms.
2. `E2:E5` (Due month): the month number of the due date.
3. `F2:F5` (Due year): the year of the due date.
4. `G2:G5` (Days overdue): the as-of date minus the due date (lock `B7`). Negative means not due yet.
=== hint
`D2:D5: =B2+C2` and `G2:G5: =$B$7-D2`.
=== setup
A1: Invoice | Issued | Terms | Due | Due month | Due year | Days overdue
A2: INV-01 | 2024-01-15 | 30
A3: INV-02 | 2024-02-20 | 14
A4: INV-03 | 2024-03-31 | 45
A5: INV-04 | 2024-12-10 | 30
A7: As of | 2024-04-01
=== starter
D2:D5: =B2+C2
=== solution
D2:D5: =B2+C2
E2:E5: =MONTH(D2)
F2:F5: =YEAR(D2)
G2:G5: =$B$7-D2
=== tests
expr | Due dates are serial numbers 45336, 45356, 45427, 45666 | JSON.stringify($values("D2:D5")) === "[45336,45356,45427,45666]"
expr | Due dates display as dates | $text("D2") === "2/14/2024" && $text("D5") === "1/9/2025"
expr | Due months are 2, 3, 5, 1 | JSON.stringify($values("E2:E5")) === "[2,3,5,1]"
expr | Due years are 2024, 2024, 2024, 2025 | JSON.stringify($values("F2:F5")) === "[2024,2024,2024,2025]"
expr | Days overdue are 47, 27, -44, -283 | JSON.stringify($values("G2:G5")) === "[47,27,-44,-283]"
expr | Days overdue lock the as-of cell | /\$B\$7/.test($formula("G5") || "")
