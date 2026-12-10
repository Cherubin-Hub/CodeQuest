---
title: Factors
kind: theory_practice
xp: 10
---
=== theory
A **factor** stores categorical data: a fixed set of **levels**, with each value stored as a level number.
```r
f <- factor(c("b", "a", "b"))
f
# [1] b a b
# Levels: a b
```
By default levels are sorted alphabetically. Pass `levels =` to choose a meaningful order. `table()` counts each level (including levels with zero counts), and `as.integer()` shows the stored codes.
=== task
1. Create `sizes <- c("small", "large", "medium", "small", "large", "small")`.
2. Make `f <- factor(sizes, levels = c("small", "medium", "large"))` and auto-print `f`.
3. Auto-print `levels(f)`, `table(f)`, `as.integer(f)` and `nlevels(f)`.
=== hint
With `table(f)` R prints the variable name `f` above the counts.
=== starter
sizes <- c("small", "large", "medium", "small", "large", "small")
# Build the factor with ordered levels and inspect it

=== solution
sizes <- c("small", "large", "medium", "small", "large", "small")
f <- factor(sizes, levels = c("small", "medium", "large"))
f
levels(f)
table(f)
as.integer(f)
nlevels(f)
=== tests
output | Prints the factor, its levels, counts and codes | [1] small  large  medium small  large  small\nLevels: small medium large\n[1] "small"  "medium" "large"\nf\n small medium  large\n     3      1      2\n[1] 1 3 2 1 3 1\n[1] 3
expr | f is a factor | $class("f") === "factor"
code | Sets the level order | /levels\s*=\s*c\s*\(\s*"small"\s*,\s*"medium"\s*,\s*"large"\s*\)/
