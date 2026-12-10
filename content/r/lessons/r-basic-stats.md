---
title: Basic Statistics
kind: theory_practice
xp: 10
---
=== theory
R was built for statistics:
```r
x <- c(2, 4, 4, 5)
mean(x); median(x)        # [1] 3.75 / [1] 4
sd(x); var(x)             # spread (sample standard deviation and variance)
range(x)                  # [1] 2 5
quantile(x)               # min, quartiles and max, named 0% to 100%
cumsum(x)                 # running total: [1]  2  6 10 15
```
Add `na.rm = TRUE` to ignore missing values: `mean(c(1, NA, 3), na.rm = TRUE)` is `2`.
=== task
Create `heights <- c(160, 172, 168, 181, 175, 158)` and auto-print, in order:
1. `mean(heights)` and `median(heights)`
2. `sd(heights)`, then the same value rounded to 2 decimals
3. `range(heights)`
4. `quantile(heights)`
5. `mean(c(1, NA, 3), na.rm = TRUE)`
=== hint
`round(sd(heights), 2)` gives `8.85`.
=== starter
heights <- c(160, 172, 168, 181, 175, 158)
# Compute the statistics

=== solution
heights <- c(160, 172, 168, 181, 175, 158)
mean(heights)
median(heights)
sd(heights)
round(sd(heights), 2)
range(heights)
quantile(heights)
mean(c(1, NA, 3), na.rm = TRUE)
=== tests
output | Prints each statistic | [1] 169\n[1] 170\n[1] 8.854377\n[1] 8.85\n[1] 158 181\n    0%    25%    50%    75%   100%\n158.00 162.00 170.00 174.25 181.00\n[1] 2
code | Uses na.rm = TRUE | /na\.rm\s*=\s*TRUE/
