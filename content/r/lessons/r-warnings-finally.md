---
title: Warnings and finally
kind: theory_practice
xp: 10
---
=== theory
A **warning** signals that something looks wrong but lets the code carry on. For example, `as.numeric("abc")` returns `NA` with the warning `NAs introduced by coercion`. Raise your own with `warning("text")`.

`tryCatch()` can handle warnings too, and its `finally` code always runs, whether or not something went wrong:
```r
tryCatch(
  as.numeric("abc"),
  warning = function(w) { cat("Warned:", conditionMessage(w), "\n"); NA },
  finally = cat("done\n")
)
```
Wrap a call in `suppressWarnings()` when a warning is expected and harmless.
=== task
1. Write `to_number(text)` that returns `tryCatch(as.numeric(text), warning = ..., finally = ...)` where the warning handler prints `Could not convert: <text>` with `cat()` and returns `NA`, and `finally` prints `checked <text>`.
2. Auto-print `to_number("42")` and `to_number("abc")`.
3. Write `check_stock(n)` that calls `warning("low stock: ", n)` when `n < 5` and then returns `n`.
4. Store `tryCatch(check_stock(2), warning = function(w) conditionMessage(w))` in `w` and auto-print it.
5. Auto-print `suppressWarnings(as.numeric("x"))`.
=== hint
`finally` runs before the value is returned, so `checked 42` appears before `[1] 42`.
=== starter
to_number <- function(text) {
  # use tryCatch with a warning handler and finally
}
check_stock <- function(n) {
  # warn when n < 5
  n
}
=== solution
to_number <- function(text) {
  tryCatch(
    as.numeric(text),
    warning = function(w) {
      cat("Could not convert:", text, "\n")
      NA
    },
    finally = cat("checked", text, "\n")
  )
}
to_number("42")
to_number("abc")
check_stock <- function(n) {
  if (n < 5) warning("low stock: ", n)
  n
}
w <- tryCatch(check_stock(2), warning = function(w) conditionMessage(w))
w
suppressWarnings(as.numeric("x"))
=== tests
output | Handles the conversion, the custom warning and suppression | checked 42\n[1] 42\nCould not convert: abc\nchecked abc\n[1] NA\n[1] "low stock: 2"\n[1] NA
expr | check_stock returns n when stock is fine | $call("check_stock", 9) === 9
code | Uses finally, warning() and suppressWarnings() | /finally\s*=[\s\S]*warning\s*\([\s\S]*suppressWarnings\s*\(/
