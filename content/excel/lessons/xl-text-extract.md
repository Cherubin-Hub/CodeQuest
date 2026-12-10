---
title: Extracting Text with LEFT, RIGHT, MID, and FIND
kind: theory_practice
xp: 10
---
=== theory
Text functions take a piece out of a longer string:

| Formula | Result |
|---|---|
| `=LEFT("UK-2024-0117", 2)` | `UK` |
| `=RIGHT("UK-2024-0117", 4)` | `0117` |
| `=MID("UK-2024-0117", 4, 4)` | `2024` (start at character 4, take 4) |
| `=LEN("Ada Lovelace")` | `12` |
| `=FIND(" ", "Ada Lovelace")` | `4` (position of the first space) |

`FIND` is case-sensitive; `SEARCH` ignores case and allows `*` and `?` wildcards. Both return `#VALUE!` when the text isn't found.

When the piece has a variable length, combine them. The first name is everything before the space:

```text
=LEFT(A2, FIND(" ", A2) - 1)
=MID(A2, FIND(" ", A2) + 1, LEN(A2))     everything after the space
```

Text functions always return **text**, even `"2024"`. Wrap the result in `VALUE(...)` to turn it into a number you can calculate with. (Microsoft 365 also has `TEXTBEFORE` and `TEXTAFTER`, which do the same job in one step.)
=== task
Column A holds full names and column B product codes like `UK-2024-0117`, rows 2 to 5.
1. `C2:C5` (First): the first name, using `LEFT` and `FIND`.
2. `D2:D5` (Last): the last name, using `MID`, `FIND` and `LEN`.
3. `E2:E5` (Country): the first 2 characters of the code.
4. `F2:F5` (Serial): the last 4 characters of the code (keep it as text).
5. `G2:G5` (Year): the 4-digit year from the middle of the code, as a **number**.
=== hint
`G2:G5: =VALUE(MID(B2,4,4))`.
=== setup
A1: Full name | Code | First | Last | Country | Serial | Year
A2: Ada Lovelace | UK-2024-0117
A3: Grace Hopper | US-2023-0458
A4: Alan Turing | UK-2022-0911
A5: Katherine Johnson | US-2024-0032
=== starter
C2:C5: =LEFT(A2,FIND(" ",A2)-1)
=== solution
C2:C5: =LEFT(A2,FIND(" ",A2)-1)
D2:D5: =MID(A2,FIND(" ",A2)+1,LEN(A2))
E2:E5: =LEFT(B2,2)
F2:F5: =RIGHT(B2,4)
G2:G5: =VALUE(MID(B2,4,4))
=== tests
expr | First names are extracted | JSON.stringify($values("C2:C5")) === JSON.stringify(["Ada","Grace","Alan","Katherine"])
expr | Last names are extracted | JSON.stringify($values("D2:D5")) === JSON.stringify(["Lovelace","Hopper","Turing","Johnson"])
expr | Countries are UK, US, UK, US | JSON.stringify($values("E2:E5")) === JSON.stringify(["UK","US","UK","US"])
expr | Serials keep their leading zeros as text | JSON.stringify($values("F2:F5")) === JSON.stringify(["0117","0458","0911","0032"])
expr | Years are real numbers | JSON.stringify($values("G2:G5")) === "[2024,2023,2022,2024]"
expr | Last names use MID and FIND | /MID\(/.test($formula("D3") || "") && /FIND\(/.test($formula("D3") || "")
