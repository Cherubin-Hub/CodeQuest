---
title: Map(), Filter() and Reduce()
kind: theory_practice
xp: 10
---
=== theory
Three functional helpers cover many loops:
```r
Filter(function(n) n > 2, c(1, 5, 3))   # keep matches: [1] 5 3
Reduce(`+`, 1:4)                        # fold left: ((1+2)+3)+4 = [1] 10
Reduce(`+`, 1:4, accumulate = TRUE)     # running totals: [1]  1  3  6 10
Map(function(a, b) a + b, 1:2, 3:4)     # walk two vectors together (returns a list)
```
Backticks turn an operator into a function name, so `` `+` `` is the addition function.
=== task
1. Create `nums <- 1:10`. Store the even numbers in `evens` with `Filter()` and auto-print it.
2. Auto-print the sum of `nums` with `Reduce()` and `` `+` ``.
3. Auto-print the running product of `1:5` with `Reduce(function(a, b) a * b, 1:5, accumulate = TRUE)`.
4. Auto-print `Map(function(name, score) paste(name, score), c("Ana", "Ben"), c(90, 85))`.
=== hint
An even number has `n %% 2 == 0`.
=== starter
nums <- 1:10
# Filter, Reduce and Map

=== solution
nums <- 1:10
evens <- Filter(function(n) n %% 2 == 0, nums)
evens
Reduce(`+`, nums)
Reduce(function(a, b) a * b, 1:5, accumulate = TRUE)
Map(function(name, score) paste(name, score), c("Ana", "Ben"), c(90, 85))
=== tests
output | Prints the evens, the sum, the running product and the mapped list | [1]  2  4  6  8 10\n[1] 55\n[1]   1   2   6  24 120\n$Ana\n[1] "Ana 90"\n\n$Ben\n[1] "Ben 85"
expr | evens holds five numbers | $vec("evens").length === 5
code | Uses Filter, Reduce and Map | /Filter\s*\([\s\S]*Reduce\s*\([\s\S]*Map\s*\(/
