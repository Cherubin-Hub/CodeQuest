---
title: AND, OR, and NOT
kind: theory_practice
xp: 10
---
=== theory
To test several conditions at once:

| Function | TRUE when |
|---|---|
| `AND(test1, test2, ...)` | **every** test is TRUE |
| `OR(test1, test2, ...)` | **at least one** test is TRUE |
| `NOT(test)` | the test is FALSE (it flips the value) |

They are usually placed inside `IF`:

```text
=IF(AND(B2>=21, C2), "Eligible", "Not eligible")
=IF(OR(B2<25, D2<2), "Review", "OK")
```

Note that Excel has no `&&` or `||` operators; `&` joins text, so always use the functions.
=== task
The sheet lists rental car applicants: `Age` (B), `Has license` (C, TRUE/FALSE) and `Years driving` (D), rows 2 to 6.
1. Header `Eligible` in `E1`; fill `E2:E6`: TRUE when age is at least 21 **and** they have a license.
2. Header `Young or new` in `F1`; fill `F2:F6`: TRUE when age is under 25 **or** years driving is under 2.
3. Header `Track` in `G1`; fill `G2:G6`: `"Fast track"` when the applicant is eligible and **not** young or new, otherwise `"Standard"`. Reference columns E and F.
=== hint
`G2:G6: =IF(AND(E2,NOT(F2)),"Fast track","Standard")`.
=== setup
A1: Name | Age | Has license | Years driving
A2: Ana | 34 | TRUE | 12
A3: Ben | 19 | TRUE | 1
A4: Cara | 23 | TRUE | 3
A5: Dev | 45 | FALSE | 0
A6: Eli | 28 | TRUE | 6
=== starter
E1: Eligible
F1: Young or new
G1: Track
=== solution
E1: Eligible
E2:E6: =AND(B2>=21,C2)
F1: Young or new
F2:F6: =OR(B2<25,D2<2)
G1: Track
G2:G6: =IF(AND(E2,NOT(F2)),"Fast track","Standard")
=== tests
expr | Eligible uses AND on age and license | JSON.stringify($values("E2:E6")) === "[true,false,true,false,true]" && /AND\(/.test($formula("E2") || "")
expr | Young or new uses OR | JSON.stringify($values("F2:F6")) === "[false,true,true,true,false]" && /OR\(/.test($formula("F2") || "")
expr | Ana and Eli get the fast track | $value("G2") === "Fast track" && $value("G6") === "Fast track"
expr | Everyone else is Standard | $value("G3") === "Standard" && $value("G4") === "Standard" && $value("G5") === "Standard"
expr | Track uses NOT | /NOT\(/.test($formula("G4") || "")
