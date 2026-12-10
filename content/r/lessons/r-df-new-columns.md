---
title: Adding and Renaming Columns
kind: theory_practice
xp: 10
---
=== theory
Assigning to a new `$name` adds a column, computed from the others with vectorized math:
```r
df$total <- df$price * df$qty
df$label <- ifelse(df$total > 100, "big", "small")
```
`which.max()` finds the row of the largest value, so `df[which.max(df$total), "item"]` names the biggest order. Rename a column by assigning into `colnames()`: `colnames(df)[1] <- "product"`.
=== task
Using `orders` from the starter:
1. Add `total` = `price * qty`.
2. Add `size` = `"big"` when `total >= 20`, otherwise `"small"`.
3. Auto-print `orders`, then `sum(orders$total)`.
4. Auto-print the `item` of the order with the largest total.
5. Rename the first column to `"product"` and auto-print `names(orders)`.
=== hint
Do the renaming last, otherwise `orders[..., "item"]` will not find the column.
=== starter
orders <- data.frame(
  item = c("pen", "book", "lamp"),
  price = c(1.5, 12, 30),
  qty = c(10, 2, 1)
)
# Add total and size, summarise, then rename

=== solution
orders <- data.frame(
  item = c("pen", "book", "lamp"),
  price = c(1.5, 12, 30),
  qty = c(10, 2, 1)
)
orders$total <- orders$price * orders$qty
orders$size <- ifelse(orders$total >= 20, "big", "small")
orders
sum(orders$total)
orders[which.max(orders$total), "item"]
colnames(orders)[1] <- "product"
names(orders)
=== tests
output | Prints the extended table, the sum, the top item and new names | item price qty total  size\n1  pen   1.5  10    15 small\n2 book  12.0   2    24   big\n3 lamp  30.0   1    30   big\n[1] 69\n[1] "lamp"\n[1] "product" "price"   "qty"     "total"   "size"
expr | total column is correct | JSON.stringify($var("orders").total) === "[15,24,30]"
code | Renames with colnames() | /colnames\s*\(\s*orders\s*\)\s*\[\s*1\s*\]\s*<-/
