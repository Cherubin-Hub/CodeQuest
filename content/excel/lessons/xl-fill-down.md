---
title: Relative References and the Fill Handle
kind: theory_practice
xp: 10
---
=== theory
Typing the same formula on every row would be slow. In Excel you type it once, then drag the small square in the corner of the cell (the **fill handle**) down or across. Excel copies the formula and **shifts its references** by the same distance:

| Cell | Formula after filling down from D2 |
|---|---|
| D2 | `=B2*C2` |
| D3 | `=B3*C3` |
| D4 | `=B4*C4` |

References that shift like this are called **relative references**. Filling **right** shifts the column letters instead: `=C2+C3` filled from `C7` to `D7` becomes `=D2+D3`.

In CodeQuest a fill is written as a range followed by the formula for its **first** cell:

```text
D2:D6: =B2*C2
```

This means "type `=B2*C2` in `D2` and drag the fill handle to `D6`". Each cell gets its own adjusted formula, exactly like in Excel.
=== task
The sheet lists five products with `Price` in column B and `Qty` in column C (rows 2 to 6).
1. Put the header `Revenue` in `D1`.
2. Fill `D2:D6` with price x quantity, starting from `=B2*C2`.
3. In `C7`, add up the quantities `C2` to `C6` with `+`, then fill that formula right to `D7` so `D7` adds up the revenue.
=== hint
`D2:D6: =B2*C2` fills down. `C7:D7: =C2+C3+C4+C5+C6` fills right.
=== setup
A1: Product | Price | Qty
A2: Desk lamp | 24.5 | 3
A3: Stapler | 8 | 10
A4: Monitor | 189.99 | 2
A5: Mouse | 15 | 6
A6: Cable | 6.5 | 12
A7: Total
=== starter
D1: Revenue
D2: =B2*C2
=== solution
D1: Revenue
D2:D6: =B2*C2
C7:D7: =C2+C3+C4+C5+C6
=== tests
expr | Every product row has its revenue | $near("D2", 73.5) && $near("D3", 80) && $near("D4", 379.98) && $near("D5", 90) && $near("D6", 78)
expr | D6 holds the adjusted formula =B6*C6 | $formula("D6") === "=B6*C6"
expr | C7 adds up the quantities (33) | $value("C7") === 33
expr | D7 adds up the revenue (701.48) | $near("D7", 701.48)
expr | D7 is the C7 formula shifted one column right | $formula("D7") === "=D2+D3+D4+D5+D6"
