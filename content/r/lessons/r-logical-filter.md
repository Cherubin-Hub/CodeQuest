---
title: Logical Vectors and Filtering
kind: theory_practice
xp: 10
---
=== theory
Comparisons are vectorized too and return **logical vectors**:
```r
x <- c(5, 12, 8)
x > 6         # [1] FALSE  TRUE  TRUE
x[x > 6]      # keep only TRUE positions: [1] 12  8
sum(x > 6)    # TRUE counts as 1: [1] 2
which(x > 6)  # positions: [1] 2 3
any(x > 10)   # [1] TRUE
```
Combine conditions with `&` (and), `|` (or) and `!` (not).
=== task
1. Create `temps <- c(18, 25, 31, 22, 35)`.
2. Store `temps > 30` in `hot` and auto-print it.
3. Auto-print `temps[hot]`, then `sum(hot)`, then `which(temps > 30)`.
4. Auto-print `any(temps < 20)`.
5. Auto-print the temperatures between 20 and 30 inclusive using `&`.
=== hint
`temps[temps >= 20 & temps <= 30]` keeps 25 and 22.
=== starter
temps <- c(18, 25, 31, 22, 35)
# Build the logical vector and filter

=== solution
temps <- c(18, 25, 31, 22, 35)
hot <- temps > 30
hot
temps[hot]
sum(hot)
which(temps > 30)
any(temps < 20)
temps[temps >= 20 & temps <= 30]
=== tests
output | Prints the logical vector and the filtered results | [1] FALSE FALSE  TRUE FALSE  TRUE\n[1] 31 35\n[1] 2\n[1] 3 5\n[1] TRUE\n[1] 25 22
expr | hot is a logical vector | JSON.stringify($vec("hot")) === "[false,false,true,false,true]"
code | Combines conditions with & | /&/
