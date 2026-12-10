---
title: Arithmetic and Math Functions
kind: theory_practice
xp: 10
---
=== theory
R is a calculator with extra operators:
```r
7 / 2     # [1] 3.5
7 %/% 2   # integer division: [1] 3
7 %% 2    # remainder (modulo): [1] 1
2 ^ 10    # power: [1] 1024
sqrt(16)  # [1] 4
round(3.14159, 2)  # [1] 3.14
```
R prints numbers with up to 7 significant digits, so `10 / 3` shows as `3.333333`. Use `round(x, digits)` to control the decimals yourself.
=== task
1. Set `total_minutes <- 135`.
2. Compute `hours` with `%/%` and `minutes` with `%%` (60 minutes per hour), and auto-print `hours` then `minutes`.
3. Auto-print the area of a circle of radius 3, `pi * 3^2`, rounded to 2 decimals.
4. Auto-print `sqrt(16)`.
=== hint
`hours <- total_minutes %/% 60` and `minutes <- total_minutes %% 60`. Then `round(pi * 3^2, 2)`.
=== starter
total_minutes <- 135
# Compute hours and minutes, then the circle area and a square root

=== solution
total_minutes <- 135
hours <- total_minutes %/% 60
minutes <- total_minutes %% 60
hours
minutes
round(pi * 3^2, 2)
sqrt(16)
=== tests
output | Prints 2, 15, 28.27 and 4 | [1] 2\n[1] 15\n[1] 28.27\n[1] 4
expr | hours and minutes are correct | $var("hours") === 2 && $var("minutes") === 15
code | Uses %/% and %% | /%\/%[\s\S]*%%|%%[\s\S]*%\/%/
