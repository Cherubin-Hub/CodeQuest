---
title: IFERROR and IFNA
kind: theory_practice
xp: 10
---
=== theory
Some errors are expected: a new product code isn't in the price list yet, a row has no quantity yet. Instead of an ugly error, show a friendly value:

```text
=IFERROR(value, value_if_error)      catches every error type
=IFNA(value, value_if_na)            catches only #N/A
```

```text
=IFNA(VLOOKUP(A2, $F$2:$G$4, 2, FALSE), "Unknown")
=IFERROR(C2/B2, 0)
```

Prefer `IFNA` around lookups: it handles "not found" but still shows other errors (like `#REF!` from a broken table), which are real bugs you want to see. Use `IFERROR` sparingly; hiding every error makes mistakes invisible.

Related checks: `ISNUMBER(x)`, `ISTEXT(x)`, `ISBLANK(x)`, `ISERROR(x)` and `ISNA(x)` return TRUE/FALSE.
=== task
The orders are in `A2:C5` (`Code`, `Qty`, `Revenue`); the product list is in `F2:G4`.
1. Fill `D2:D5` with the product name, showing `Unknown` when the code isn't in the list. Use `IFNA` and lock the table.
2. Fill `E2:E5` with the average price, revenue / quantity, showing `0` when the division fails. Use `IFERROR`.
=== hint
`D2:D5: =IFNA(VLOOKUP(A2,$F$2:$G$4,2,FALSE),"Unknown")` and `E2:E5: =IFERROR(C2/B2,0)`.
=== setup
A1: Code | Qty | Revenue | Product | Avg price
A2: P1 | 4 | 100
A3: P9 | 0 | 0
A4: P2 | 5 | 62.5
A5: P3 | 0 | 15
F1: Code | Name
F2: P1 | Pen
F3: P2 | Pad
F4: P3 | Ink
=== starter
D2:D5: =VLOOKUP(A2,$F$2:$G$4,2,FALSE)
E2:E5: =C2/B2
=== solution
D2:D5: =IFNA(VLOOKUP(A2,$F$2:$G$4,2,FALSE),"Unknown")
E2:E5: =IFERROR(C2/B2,0)
=== tests
expr | Product names fall back to Unknown | JSON.stringify($values("D2:D5")) === JSON.stringify(["Pen","Unknown","Pad","Ink"])
expr | Product names use IFNA | /^=IFNA\(VLOOKUP\(/.test($formula("D3") || "")
expr | Average prices fall back to 0 | JSON.stringify($values("E2:E5")) === "[25,0,12.5,0]"
expr | Average prices use IFERROR | /^=IFERROR\(/.test($formula("E5") || "")
