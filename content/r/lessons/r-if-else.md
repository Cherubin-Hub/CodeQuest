---
title: if, else and ifelse()
kind: theory_practice
xp: 10
---
=== theory
`if` runs code when a **single** TRUE/FALSE condition holds:
```r
x <- 7
if (x > 10) {
  print("big")
} else if (x > 5) {
  print("medium")
} else {
  print("small")
}
```
The condition must be one value. To decide for **every element** of a vector, use the vectorized `ifelse(test, yes, no)`:
```r
ifelse(c(3, 8) > 5, "high", "low")   # [1] "low"  "high"
```
=== task
1. Set `temp <- 27` and write an `if` / `else if` / `else` chain that prints `"Hot"` when `temp > 30`, `"Warm"` when `temp > 20`, and `"Cold"` otherwise.
2. Create `scores <- c(45, 72, 90)` and auto-print `ifelse(scores >= 60, "pass", "fail")`.
=== hint
Put `else` on the same line as the closing `}` of the previous block: `} else if (temp > 20) {`.
=== starter
temp <- 27
scores <- c(45, 72, 90)
# Write the if chain and the ifelse call

=== solution
temp <- 27
scores <- c(45, 72, 90)
if (temp > 30) {
  print("Hot")
} else if (temp > 20) {
  print("Warm")
} else {
  print("Cold")
}
ifelse(scores >= 60, "pass", "fail")
=== tests
output | Prints Warm and the pass/fail vector | [1] "Warm"\n[1] "fail" "pass" "pass"
code | Uses an else if chain | /else\s+if\s*\(/
code | Uses ifelse() | /ifelse\s*\(/
