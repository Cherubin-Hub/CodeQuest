---
title: Group Summaries with table(), tapply() and aggregate()
kind: theory_practice
xp: 10
---
=== theory
Three ways to summarise by group:
```r
table(df$team)                          # how many rows per group
tapply(df$score, df$team, mean)         # one value per group (named vector)
aggregate(score ~ team, data = df, FUN = mean)  # a data frame of results
```
Groups always come out in sorted order. In `aggregate()`, the formula `score ~ team` reads as "score, grouped by team". When `table()` gets an expression like `df$team` (not a plain variable name), it prints an empty line where the variable name would go.
=== task
Using `sales` from the starter, auto-print:
1. `table(sales$region)`
2. The total `amount` per region with `tapply(..., sum)`
3. The mean `amount` per region with `aggregate()`
=== hint
`aggregate(amount ~ region, data = sales, FUN = mean)`.
=== starter
sales <- data.frame(
  region = c("North", "South", "North", "East", "South", "North"),
  amount = c(120, 80, 150, 60, 95, 30)
)
# Count, total and average by region

=== solution
sales <- data.frame(
  region = c("North", "South", "North", "East", "South", "North"),
  amount = c(120, 80, 150, 60, 95, 30)
)
table(sales$region)
tapply(sales$amount, sales$region, sum)
aggregate(amount ~ region, data = sales, FUN = mean)
=== tests
output | Prints the counts, totals and means by region | East North South\n    1     3     2\n East North South\n   60   300   175\n  region amount\n1   East   60.0\n2  North  100.0\n3  South   87.5
code | Uses tapply and aggregate | /tapply\s*\([\s\S]*aggregate\s*\(/
