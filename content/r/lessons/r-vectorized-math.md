---
title: Vectorized Math and Recycling
kind: theory_practice
xp: 10
---
=== theory
Arithmetic on vectors works **element by element**, with no loop needed:
```r
x <- c(1, 2, 3)
x * 10            # [1] 10 20 30
x + c(10, 20, 30) # [1] 11 22 33
sum(x)            # [1] 6
```
If one vector is shorter, R **recycles** it: `c(1, 2, 3, 4) + c(0, 100)` gives `1 102 3 104`. When printed together, numbers share the same number of decimals, so `c(11, 38.5)` prints as `11.0 38.5`.
=== task
1. Create `prices <- c(10, 20, 35)`.
2. Store `prices * 1.1` in `with_tax` and auto-print it.
3. Auto-print `sum(prices)`.
4. Auto-print `prices + c(1, 2, 3)`.
5. Auto-print `c(1, 2, 3, 4) * c(10, 100)` to see recycling.
=== hint
`with_tax <- prices * 1.1`, then put `with_tax` on its own line to print it.
=== starter
prices <- c(10, 20, 35)
# Add tax, sum, add a vector, and try recycling

=== solution
prices <- c(10, 20, 35)
with_tax <- prices * 1.1
with_tax
sum(prices)
prices + c(1, 2, 3)
c(1, 2, 3, 4) * c(10, 100)
=== tests
output | Prints the taxed prices, total, sums and recycled product | [1] 11.0 22.0 38.5\n[1] 65\n[1] 11 22 38\n[1]  10 200  30 400
expr | with_tax is vectorized | Math.abs($vec("with_tax")[2] - 38.5) < 1e-9 && $vec("with_tax").length === 3
nocode | Does not use a loop | /\bfor\s*\(/
