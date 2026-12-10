---
title: Errors with stop() and tryCatch()
kind: theory_practice
xp: 10
---
=== theory
`stop("message")` raises an error and halts the current code. `tryCatch()` runs code and lets you handle an error instead of crashing:
```r
result <- tryCatch(
  log(-1) + stop("bad input"),
  error = function(e) {
    cat("Problem:", conditionMessage(e), "\n")
    NA                # the handler's value becomes the result
  }
)
```
`conditionMessage(e)` returns just the message text you passed to `stop()`. Validate inputs early in your functions so mistakes fail loudly with a clear message.
=== task
1. Write `check_age(age)` that calls `stop("age must be a number")` when `age` is not numeric (`!is.numeric(age)`), `stop("age cannot be negative")` when `age < 0`, and otherwise returns `age`.
2. Store `tryCatch(check_age(-5), error = ...)` in `result`, where the handler prints `Caught: <message>` with `cat()` and returns `NA`. Auto-print `result`.
3. Auto-print `tryCatch(check_age("ten"), error = function(e) conditionMessage(e))`.
4. Auto-print `check_age(30)`.
=== hint
Check the type first: `"ten" < 0` would compare text, not numbers.
=== starter
check_age <- function(age) {
  # validate, then return age
}
=== solution
check_age <- function(age) {
  if (!is.numeric(age)) stop("age must be a number")
  if (age < 0) stop("age cannot be negative")
  age
}
result <- tryCatch(check_age(-5), error = function(e) {
  cat("Caught:", conditionMessage(e), "\n")
  NA
})
result
tryCatch(check_age("ten"), error = function(e) conditionMessage(e))
check_age(30)
=== tests
output | Catches both errors and returns the valid age | Caught: age cannot be negative\n[1] NA\n[1] "age must be a number"\n[1] 30
expr | check_age raises the right messages | $r('tryCatch(check_age(-1), error = function(e) conditionMessage(e))') === "age cannot be negative"
code | Uses stop() and tryCatch() | /stop\s*\([\s\S]*tryCatch\s*\(/
