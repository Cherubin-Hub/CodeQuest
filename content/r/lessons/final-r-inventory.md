---
title: "Final Challenge: Stock Keeper"
kind: mastery
xp: 25
gems: 5
---
=== theory
Use a named vector as a small inventory, update it through functions, and protect it with `stop()` and `tryCatch()`.
=== task
1. Start with `stock <- c(apple = 10, pear = 4)`.
2. Write `add_stock(stock, item, n)`: if `item` is already in `names(stock)` add `n` to it, otherwise create it with `stock[item] <- n`. Return `stock`.
3. Write `remove_stock(stock, item, n)`: if the item is missing or has fewer than `n`, `stop("not enough ", item)`; otherwise subtract `n` and return `stock`.
4. Add 6 `"kiwi"`, add 5 `"apple"`, remove 3 `"pear"` (reassigning `stock` each time).
5. Try to remove 10 `"kiwi"` inside `tryCatch()`. Store the error message in `msg` (or `"ok"` on success) and auto-print `msg`.
6. Auto-print `stock`, then print `Low stock: pear` for items below 5 using `cat()`.
=== hint
Use `%in%` to test membership and `stock[[item]]` to read a single count.
=== starter
stock <- c(apple = 10, pear = 4)
# Write add_stock() and remove_stock(), then run the steps

=== solution
stock <- c(apple = 10, pear = 4)
add_stock <- function(stock, item, n) {
  if (item %in% names(stock)) {
    stock[item] <- stock[item] + n
  } else {
    stock[item] <- n
  }
  stock
}
remove_stock <- function(stock, item, n) {
  if (!(item %in% names(stock)) || stock[[item]] < n) {
    stop("not enough ", item)
  }
  stock[item] <- stock[item] - n
  stock
}
stock <- add_stock(stock, "kiwi", 6)
stock <- add_stock(stock, "apple", 5)
stock <- remove_stock(stock, "pear", 3)
msg <- tryCatch({
  stock <- remove_stock(stock, "kiwi", 10)
  "ok"
}, error = function(e) conditionMessage(e))
msg
stock
low <- names(stock)[stock < 5]
cat("Low stock:", low, "\n")
=== tests
output | Reports the failed removal, the stock and the low items | [1] "not enough kiwi"\napple  pear  kiwi\n   15     1     6\nLow stock: pear
expr | stock was updated correctly | JSON.stringify($vec("stock")) === "[15,1,6]"
expr | remove_stock refuses unknown items | $r('tryCatch(remove_stock(stock, "plum", 1), error = function(e) conditionMessage(e))') === "not enough plum"
