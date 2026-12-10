---
title: for Loops
kind: theory_practice
xp: 10
---
=== theory
A `for` loop runs its body once per element of a vector:
```r
for (n in c(2, 4, 6)) {
  print(n / 2)
}
```
Use `seq_along(x)` to loop over **positions** (1, 2, ...) and `x[i]` to read each element. You can grow a vector inside a loop by assigning to a new position: `out[i] <- value`.

Remember that in R most things are already vectorized, so reach for a loop only when each step depends on the previous one or does side effects like printing.
=== task
1. Sum the numbers `1:5` with a `for` loop into `total` (start at `0`) and auto-print `total`.
2. With `fruits <- c("apple", "kiwi")`, loop over `seq_along(fruits)` and `cat(i, fruits[i], "\n")` for each.
3. Start with `squares <- numeric(0)` and fill `squares[k] <- k^2` for `k` in `1:4`, then auto-print `squares`.
=== hint
`for (i in seq_along(fruits)) cat(i, fruits[i], "\n")` prints `1 apple` and `2 kiwi`.
=== starter
total <- 0
fruits <- c("apple", "kiwi")
squares <- numeric(0)
# Write the three loops

=== solution
total <- 0
for (n in 1:5) {
  total <- total + n
}
total
fruits <- c("apple", "kiwi")
for (i in seq_along(fruits)) {
  cat(i, fruits[i], "\n")
}
squares <- numeric(0)
for (k in 1:4) {
  squares[k] <- k^2
}
squares
=== tests
output | Prints 15, the numbered fruits and the squares | [1] 15\n1 apple\n2 kiwi\n[1]  1  4  9 16
expr | squares is 1 4 9 16 | JSON.stringify($vec("squares")) === "[1,4,9,16]"
code | Uses for loops with seq_along | /for\s*\(\s*\w+\s+in\s+seq_along\s*\(/
