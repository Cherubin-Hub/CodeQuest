---
title: Operator Order and Parentheses
kind: theory_practice
xp: 10
---
=== theory
When a formula has several operators, Excel applies them in a fixed order (highest first):

| Order | Operator | Meaning |
|---|---|---|
| 1 | `-` (in front of a value) | negation, e.g. `-A1` |
| 2 | `%` | percent: `10%` is `0.1` |
| 3 | `^` | power: `2^3` is `8` |
| 4 | `*` and `/` | multiply, divide |
| 5 | `+` and `-` | add, subtract |
| 6 | `&` | join text |
| 7 | `=` `<>` `<` `>` `<=` `>=` | compare |

Operators on the same level run **left to right**. Parentheses `( )` always win, so use them to say exactly what you mean:

```text
=10+20/2      -> 20   (division first)
=(10+20)/2    -> 15
```

Two Excel surprises worth remembering:
- Negation binds tighter than `^`, so `=-3^2` is `9` (Excel squares `-3`). Write `=-(3^2)` to get `-9`.
- `^` also runs left to right: `=2^3^2` is `(2^3)^2 = 64`.

`%` is handy in formulas: `=B1*10%` is the same as `=B1*0.1`.
=== task
The sheet holds a price (`B1` = 80), a discount (`B2` = 25%) and shipping (`B3` = 5). The formulas in the starter give wrong answers because of operator order. Fix them:
1. `B5`: price after the discount, plus shipping. Expected `65`.
2. `B6`: the average of the price and the shipping, `(80 + 5) / 2`. Expected `42.5`.
3. `B7`: 10% of the price, written with the `%` operator. Expected `8`.
4. `B8`: enter `=-3^2` and keep it, so you can see Excel's answer (`9`).
=== hint
Wrap the part that must happen first in parentheses: `=B1*(1-B2)+B3` and `=(B1+B3)/2`.
=== setup
A1: Price | 80
A2: Discount | 25%
A3: Shipping | 5
A5: After discount + shipping
A6: Average of price and shipping
A7: 10% of price
A8: Negation vs power
=== starter
# Fix the operator order in these formulas
B5: =B1*1-B2+B3
B6: =B1+B3/2
B7: =B1*10
B8: =-3^2
=== solution
B5: =B1*(1-B2)+B3
B6: =(B1+B3)/2
B7: =B1*10%
B8: =-3^2
=== tests
expr | B5 applies the discount before adding shipping (65) | $near("B5", 65)
expr | B6 averages price and shipping (42.5) | $near("B6", 42.5)
expr | B7 is 10% of the price (8) | $near("B7", 8)
expr | B7 uses the % operator | /%/.test($formula("B7") || "")
expr | B8 shows that =-3^2 is 9 in Excel | $value("B8") === 9 && /-3\^2/.test($formula("B8") || "")
expr | The formulas still reference the input cells | /B1/.test($formula("B5") || "") && /B2/.test($formula("B5") || "") && /B3/.test($formula("B6") || "")
