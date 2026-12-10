---
title: Rounding and ABS
kind: theory_practice
xp: 10
---
=== theory
Formatting a cell to show 2 decimals only changes how it **looks**; the full value is still used in later calculations. To change the value itself, round it:

| Formula | Result | Rule |
|---|---|---|
| `=ROUND(2.345, 2)` | 2.35 | nearest; halves go away from zero |
| `=ROUND(-2.5, 0)` | -3 | |
| `=ROUNDUP(2.341, 2)` | 2.35 | always away from zero |
| `=ROUNDDOWN(2.349, 2)` | 2.34 | always toward zero |
| `=ROUND(1234, -2)` | 1200 | negative digits round to tens, hundreds... |
| `=ABS(-7.5)` | 7.5 | distance from zero (drops the sign) |

The second argument is the number of decimal places to keep.
=== task
Six friends split a restaurant bill of 187.45 (`B1`, number of people in `B2`). Fill in:
1. `B3`: the exact share, bill / people.
2. `B4`: the share rounded to cents (2 decimals) with `ROUND`.
3. `B5`: the share rounded **up** to cents, so the bill is always covered.
4. `B6`: the share rounded up to a whole number.
5. `B7`: the bill rounded to the nearest 10.
6. `B8`: how far `B5` x people is from the bill, as a positive number (use `ABS`).
=== hint
`=ROUNDUP(B3,2)`, `=ROUNDUP(B3,0)`, `=ROUND(B1,-1)` and `=ABS(B5*B2-B1)`.
=== setup
A1: Bill | 187.45
A2: People | 6
A3: Exact share
A4: Rounded to cents
A5: Rounded up to cents
A6: Rounded up to whole
A7: Bill to nearest 10
A8: Overpaid
=== starter
B3: =B1/B2
=== solution
B3: =B1/B2
B4: =ROUND(B3,2)
B5: =ROUNDUP(B3,2)
B6: =ROUNDUP(B3,0)
B7: =ROUND(B1,-1)
B8: =ABS(B5*B2-B1)
=== tests
expr | B3 is the exact share | $near("B3", 187.45 / 6)
expr | B4 rounds the share to 31.24 | $value("B4") === 31.24 && /ROUND\(/.test($formula("B4") || "")
expr | B5 rounds up to 31.25 | $value("B5") === 31.25 && /ROUNDUP\(/.test($formula("B5") || "")
expr | B6 rounds up to 32 | $value("B6") === 32
expr | B7 rounds the bill to 190 | $value("B7") === 190
expr | B8 shows the 0.05 overpayment with ABS | $near("B8", 0.05) && /ABS\(/.test($formula("B8") || "")
