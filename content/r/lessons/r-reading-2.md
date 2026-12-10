---
title: "Reading Code: An Order Summary Function"
kind: theory_practice
xp: 10
---
=== theory
Before calling a function someone else wrote, read what it **returns**. A function that returns a `list` gives you several named results; pick them out with `$`.
=== task
Read `summarise_orders()` in the editor, then under the `TODO`:
1. Call it on `orders` and store the result in `report`.
2. Print `Orders: 5` with `cat(sprintf("Orders: %d\n", report$count))`.
3. Print `Revenue: 147.00` using `sprintf()` with `%.2f`.
4. Print `Top customer: kim` with `cat()`.
5. Print the per-customer totals with `print(report$per_customer)`.
=== hint
The list has four elements: `count`, `revenue`, `top_customer` and `per_customer`.
=== starter
orders <- data.frame(
  id = 101:105,
  customer = c("kim", "lee", "kim", "max", "lee"),
  amount = c(40, 15.5, 22, 60, 9.5)
)

summarise_orders <- function(df) {
  per_customer <- tapply(df$amount, df$customer, sum)
  list(
    count = nrow(df),
    revenue = sum(df$amount),
    top_customer = names(per_customer)[which.max(per_customer)],
    per_customer = per_customer
  )
}

# TODO: call summarise_orders() and print the report
=== solution
orders <- data.frame(
  id = 101:105,
  customer = c("kim", "lee", "kim", "max", "lee"),
  amount = c(40, 15.5, 22, 60, 9.5)
)

summarise_orders <- function(df) {
  per_customer <- tapply(df$amount, df$customer, sum)
  list(
    count = nrow(df),
    revenue = sum(df$amount),
    top_customer = names(per_customer)[which.max(per_customer)],
    per_customer = per_customer
  )
}

report <- summarise_orders(orders)
cat(sprintf("Orders: %d\n", report$count))
cat(sprintf("Revenue: %.2f\n", report$revenue))
cat("Top customer:", report$top_customer, "\n")
print(report$per_customer)
=== tests
output | Prints the four parts of the report | Orders: 5\nRevenue: 147.00\nTop customer: kim\nkim lee max\n 62  25  60
expr | report is the returned list | $r('report$top_customer') === "kim" && $r('report$count') === 5
code | Calls summarise_orders(orders) | /summarise_orders\s*\(\s*orders\s*\)/
