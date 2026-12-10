---
title: Cleaning and Joining Text
kind: theory_practice
xp: 10
---
=== theory
Imported data is often messy: random capitals, extra spaces, inconsistent punctuation. Fix it with formulas instead of retyping:

| Function | Does |
|---|---|
| `TRIM(text)` | removes leading/trailing spaces and squeezes inner runs of spaces to one |
| `PROPER(text)` | Capitalizes Each Word |
| `UPPER(text)` / `LOWER(text)` | ALL CAPS / all lowercase |
| `SUBSTITUTE(text, old, new)` | replaces every `old` with `new` |

Nest them: `=PROPER(TRIM(A2))`.

To **join** text use `&` or a function:

```text
=D2 & " (" & F2 & ")"
=CONCAT(A2, " ", B2)
=TEXTJOIN(", ", TRUE, F2:F5)     delimiter, ignore empty cells, range
```

In CodeQuest, text in double quotes keeps its spaces exactly, which is how the messy names in this lesson's data were typed.
=== task
Columns A to C hold messy names, phone numbers and cities (rows 2 to 5).
1. `D2:D5`: the name trimmed and in proper case.
2. `E2:E5`: the phone number without the `-`.
3. `F2:F5`: the city in capitals.
4. `G2:G5`: the clean name followed by the city in parentheses, e.g. `Ada Lovelace (LONDON)`.
5. `H2`: all four cities from `F2:F5` in one cell, separated by `, `.
=== hint
`G2:G5: =D2&" ("&F2&")"` and `H2: =TEXTJOIN(", ",TRUE,F2:F5)`.
=== setup
A1: Raw name | Raw phone | City | Name | Phone | City | Label | All cities
A2: "  ada   LOVELACE " | 555-0101 | london
A3: grace hopper | 555-0199 | new york
A4: " ALAN  turing" | 555-0142 | manchester
A5: "katherine   johnson  " | 555-0177 | hampton
=== starter
# PROPER alone keeps the extra spaces
D2:D5: =PROPER(A2)
=== solution
D2:D5: =PROPER(TRIM(A2))
E2:E5: =SUBSTITUTE(B2,"-","")
F2:F5: =UPPER(C2)
G2:G5: =D2&" ("&F2&")"
H2: =TEXTJOIN(", ",TRUE,F2:F5)
=== tests
expr | Names are trimmed and in proper case | JSON.stringify($values("D2:D5")) === JSON.stringify(["Ada Lovelace","Grace Hopper","Alan Turing","Katherine Johnson"])
expr | Phone numbers lose the dash | JSON.stringify($values("E2:E5")) === JSON.stringify(["5550101","5550199","5550142","5550177"])
expr | Cities are in capitals | $value("F3") === "NEW YORK" && $value("F5") === "HAMPTON"
expr | Labels join name and city | $value("G2") === "Ada Lovelace (LONDON)" && $value("G3") === "Grace Hopper (NEW YORK)"
expr | H2 joins all cities with TEXTJOIN | $value("H2") === "LONDON, NEW YORK, MANCHESTER, HAMPTON" && /TEXTJOIN\(/.test($formula("H2") || "")
