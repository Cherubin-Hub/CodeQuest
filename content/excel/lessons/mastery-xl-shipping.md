---
title: Mastery: Shipping Cost Rules
kind: mastery
xp: 25
gems: 5
---
=== theory
Business rules usually stack: a base price from a table of tiers, extra fees for options, and a flag for orders someone should double-check. Build each rule in its own column so it is easy to audit, then combine them.

Adding an `IF` that returns 0 when a rule does not apply is a common trick:

```text
=E2 + IF(C2, 10, 0) + IF(D2<>"US", 12, 0)
```
=== task
The sheet lists orders with `Weight (kg)` (B), `Express` (C, TRUE/FALSE) and `Country` (D), rows 2 to 6.
1. Header `Base` in `E1`; fill `E2:E6` using `IFS`: weight up to 1 kg costs 5, up to 5 kg costs 9, heavier costs 15.
2. Header `Total` in `F1`; fill `F2:F6`: base + 10 if express + 12 if the country is not `US`.
3. Header `Check` in `G1`; fill `G2:G6`: `"Check"` if the total is over 30 **or** the order is express **and** international, otherwise `"OK"`.
=== hint
`=IFS(B2<=1,5,B2<=5,9,TRUE,15)` and `=IF(OR(F2>30,AND(C2,D2<>"US")),"Check","OK")`.
=== setup
A1: Order | Weight (kg) | Express | Country
A2: 501 | 0.8 | FALSE | US
A3: 502 | 3 | TRUE | US
A4: 503 | 7.5 | FALSE | CA
A5: 504 | 1 | TRUE | DE
A6: 505 | 12 | TRUE | MX
=== starter
E1: Base
F1: Total
G1: Check
=== solution
E1: Base
E2:E6: =IFS(B2<=1,5,B2<=5,9,TRUE,15)
F1: Total
F2:F6: =E2+IF(C2,10,0)+IF(D2<>"US",12,0)
G1: Check
G2:G6: =IF(OR(F2>30,AND(C2,D2<>"US")),"Check","OK")
=== tests
expr | Base costs follow the weight tiers | JSON.stringify($values("E2:E6")) === "[5,9,15,5,15]"
expr | A weight of exactly 1 kg costs 5 | $value("E5") === 5
expr | Totals add express and international fees | JSON.stringify($values("F2:F6")) === "[5,19,27,27,37]"
expr | Express international orders and totals over 30 are flagged | JSON.stringify($values("G2:G6")) === JSON.stringify(["OK","OK","OK","Check","Check"])
expr | The flag combines OR and AND | /OR\(/.test($formula("G2") || "") && /AND\(/.test($formula("G2") || "")
