---
title: Formatting Numbers with TEXT
kind: theory_practice
xp: 10
---
=== theory
Normally you format a cell with **Home > Number Format** (or Ctrl+1): the value stays a number and only its look changes. But when you join a number into a sentence with `&`, the format is lost: `="Total: "&B2` gives `Total: 1234567.891`.

`TEXT(value, format_text)` turns a number into formatted **text**:

| Format | 1234.5 / 0.0834 / a date | Result |
|---|---|---|
| `"0.00"` | 1234.5 | `1234.50` |
| `"#,##0"` | 1234.5 | `1,235` |
| `"$#,##0.00"` | 1234.5 | `$1,234.50` |
| `"0.0%"` | 0.0834 | `8.3%` |
| `"000"` | 42 | `042` (pad with zeros) |
| `"yyyy-mm-dd"` | Mar 5, 2024 | `2024-03-05` |
| `"mmm d, yyyy"` | Mar 5, 2024 | `Mar 5, 2024` |
| `"dddd"` | Mar 5, 2024 | `Tuesday` |

`0` always shows a digit, `#` only shows significant digits, `,` adds thousands separators. Because the result is text, you can't do math with it any more; keep the original number for calculations.
=== task
Column B holds a revenue (B2), a growth rate (B3), a launch date (B4) and a unit count (B5). Fill column C:
1. `C2`: revenue as `$1,234,567.89`.
2. `C3`: growth as a percentage with one decimal (`8.3%`).
3. `C4`: the date as `Mar 5, 2024`.
4. `C5`: the units padded to 3 digits (`042`).
5. `C6`: the sentence `Revenue: $1,234,568` (revenue rounded to whole dollars with thousands separators).
6. `C7`: the weekday name of the launch date.
=== hint
`C6: ="Revenue: "&TEXT(B2,"$#,##0")` and `C7: =TEXT(B4,"dddd")`.
=== setup
A1: Metric | Value | Formatted
A2: Revenue | 1234567.891
A3: Growth | 0.0834
A4: Launch date | 2024-03-05
A5: Units | 42
A6: Sentence
A7: Weekday
=== starter
C2: =TEXT(B2,"0.00")
=== solution
C2: =TEXT(B2,"$#,##0.00")
C3: =TEXT(B3,"0.0%")
C4: =TEXT(B4,"mmm d, yyyy")
C5: =TEXT(B5,"000")
C6: ="Revenue: "&TEXT(B2,"$#,##0")
C7: =TEXT(B4,"dddd")
=== tests
expr | C2 shows $1,234,567.89 | $value("C2") === "$1,234,567.89"
expr | C3 shows 8.3% | $value("C3") === "8.3%"
expr | C4 shows Mar 5, 2024 | $value("C4") === "Mar 5, 2024"
expr | C5 shows 042 | $value("C5") === "042"
expr | C6 builds the sentence | $value("C6") === "Revenue: $1,234,568"
expr | C7 shows Tuesday | $value("C7") === "Tuesday"
expr | Every cell uses TEXT on the original value | ["C2","C3","C4","C5","C6","C7"].every(function (a) { return /TEXT\(B/.test($formula(a) || ""); })
