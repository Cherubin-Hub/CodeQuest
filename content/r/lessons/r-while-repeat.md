---
title: while, repeat, break and next
kind: theory_practice
xp: 10
---
=== theory
`while` repeats as long as its condition is TRUE:
```r
n <- 1
while (n < 100) n <- n * 2
n   # [1] 128
```
`repeat` loops forever until you call `break`. Inside any loop, `next` skips to the next iteration:
```r
i <- 0
repeat {
  i <- i + 1
  if (i == 2) next   # skip 2
  if (i > 3) break   # stop after 3
  cat(i, "")
}
# prints: 1 3
```
=== task
1. Start with `balance <- 100` and `years <- 0`. While `balance < 150`, multiply `balance` by `1.1` and add 1 to `years`. Auto-print `years`, then `round(balance, 2)`.
2. Start with `n <- 0` and write a `repeat` loop that adds 1 to `n`, skips even numbers with `next`, stops with `break` once `n > 7`, and otherwise prints `cat(n, "")`. After the loop, `cat("\n")`.
=== hint
Order matters in the `repeat` body: increment first, then `next` for even numbers, then `break`, then `cat`.
=== starter
balance <- 100
years <- 0
n <- 0
# Write the while loop and the repeat loop

=== solution
balance <- 100
years <- 0
while (balance < 150) {
  balance <- balance * 1.1
  years <- years + 1
}
years
round(balance, 2)
n <- 0
repeat {
  n <- n + 1
  if (n %% 2 == 0) next
  if (n > 7) break
  cat(n, "")
}
cat("\n")
=== tests
output | Prints 5 years, the balance and the odd numbers | [1] 5\n[1] 161.05\n1 3 5 7
code | Uses while and repeat | /while\s*\([\s\S]*repeat/
code | Uses next and break | /\bnext\b[\s\S]*\bbreak\b|\bbreak\b[\s\S]*\bnext\b/
