---
title: "Recap: Safe Quantity Parser"
kind: mastery
xp: 25
gems: 5
---
=== theory
Validate messy input with `stop()`, keep going with `tryCatch()`, and keep a running total that survives bad rows.
=== task
1. Write `parse_qty(s)` that converts `s` with `suppressWarnings(as.numeric(s))`, calls `stop("not a number: ", s)` if the result is `NA`, `stop("negative: ", s)` if it is below 0, and otherwise returns the number.
2. Loop over `inputs <- c("10", "x", "25", "-3")`. For each value update `total` (start at `0`) inside `tryCatch()`: add `parse_qty(s)` on success, or print `Skipped -> <message>` and keep the old total on error.
3. Print `Total: 35` with `cat()`.
=== hint
Make the `tryCatch()` return the new total: `total <- tryCatch(total + parse_qty(s), error = function(e) { cat(...); total })`.
=== starter
parse_qty <- function(s) {
  # convert and validate
}
inputs <- c("10", "x", "25", "-3")
total <- 0
=== solution
parse_qty <- function(s) {
  n <- suppressWarnings(as.numeric(s))
  if (is.na(n)) stop("not a number: ", s)
  if (n < 0) stop("negative: ", s)
  n
}
inputs <- c("10", "x", "25", "-3")
total <- 0
for (s in inputs) {
  total <- tryCatch(total + parse_qty(s), error = function(e) {
    cat("Skipped ->", conditionMessage(e), "\n")
    total
  })
}
cat("Total:", total, "\n")
=== tests
output | Skips the two bad rows and totals the rest | Skipped -> not a number: x\nSkipped -> negative: -3\nTotal: 35
expr | parse_qty converts good input | $call("parse_qty", "7") === 7
expr | parse_qty rejects negatives | $r('tryCatch(parse_qty("-1"), error = function(e) conditionMessage(e))') === "negative: -1"
