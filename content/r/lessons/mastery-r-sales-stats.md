---
title: "Challenge: Sales by Category"
kind: mastery
xp: 25
gems: 5
---
=== theory
Mix data-frame columns, `tapply()`, `which.max()` and `sapply()` to find what sells best.
=== task
Using `sales` from the starter:
1. Add `revenue` = `units * price`.
2. Store total revenue per `category` in `by_cat` with `tapply()` and auto-print it.
3. Store the name of the best category in `best` and print `Best category: toys` with `cat()`.
4. Store `sapply(sales[, c("units", "revenue")], mean)` in `avg` and auto-print it.
=== hint
`names(by_cat)[which.max(by_cat)]` returns the category with the highest total.
=== starter
sales <- data.frame(
  product = c("A", "B", "C", "D", "E"),
  category = c("tools", "toys", "tools", "toys", "books"),
  units = c(10, 4, 7, 12, 3),
  price = c(2.5, 10, 4, 3, 15)
)
# Add revenue, summarise by category, find the best and average the numbers

=== solution
sales <- data.frame(
  product = c("A", "B", "C", "D", "E"),
  category = c("tools", "toys", "tools", "toys", "books"),
  units = c(10, 4, 7, 12, 3),
  price = c(2.5, 10, 4, 3, 15)
)
sales$revenue <- sales$units * sales$price
by_cat <- tapply(sales$revenue, sales$category, sum)
by_cat
best <- names(by_cat)[which.max(by_cat)]
cat("Best category:", best, "\n")
avg <- sapply(sales[, c("units", "revenue")], mean)
avg
=== tests
output | Prints totals by category, the best one and the averages | books tools  toys\n   45    53    76\nBest category: toys\n  units revenue\n    7.2    34.8
expr | best is toys | $var("best") === "toys"
expr | revenue column added | JSON.stringify($var("sales").revenue) === "[25,40,28,36,45]"
