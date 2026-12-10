---
title: Defaults, return() and Multiple Results
kind: theory_practice
xp: 10
---
=== theory
Arguments can have **default values**, used when the caller leaves them out:
```r
power <- function(x, p = 2) x^p
power(3)        # [1] 9
power(3, p = 3) # [1] 27
```
`return(value)` exits early, which is handy for guard checks. To hand back several values, return a **list** and pick parts with `$`:
```r
minmax <- function(x) list(lo = min(x), hi = max(x))
minmax(c(4, 1, 9))$hi   # [1] 9
```
=== task
1. Write `greet(name, greeting = "Hello")` returning `paste0(greeting, ", ", name, "!")`. Auto-print `greet("Sam")` and `greet("Sam", greeting = "Hi")`.
2. Write `safe_divide(a, b)` that returns `NA` early with `return(NA)` when `b == 0`, otherwise `a / b`. Auto-print `safe_divide(10, 4)` and `safe_divide(1, 0)`.
3. Write `stats(x)` returning `list(min = min(x), max = max(x))` and auto-print `stats(c(4, 9, 2))$max`.
=== hint
Inside `safe_divide`: `if (b == 0) { return(NA) }` then `a / b` as the last line.
=== starter
# Define greet(), safe_divide() and stats()

=== solution
greet <- function(name, greeting = "Hello") {
  paste0(greeting, ", ", name, "!")
}
greet("Sam")
greet("Sam", greeting = "Hi")
safe_divide <- function(a, b) {
  if (b == 0) {
    return(NA)
  }
  a / b
}
safe_divide(10, 4)
safe_divide(1, 0)
stats <- function(x) {
  list(min = min(x), max = max(x))
}
stats(c(4, 9, 2))$max
=== tests
output | Prints the greetings, divisions and max | [1] "Hello, Sam!"\n[1] "Hi, Sam!"\n[1] 2.5\n[1] NA\n[1] 9
expr | greet uses its default | $call("greet", "Lee") === "Hello, Lee!"
expr | stats returns min and max | $r('stats(c(3, 8, 1))$min') === 1
code | Uses return() | /return\s*\(/
