---
title: "Final Project: Sales Data Report"
kind: project
xp: 100
gems: 25
---
=== theory
Analyse a small sales dataset end to end, the way you would in a real R script:
- **Load**: `read.csv(text = raw_csv)` parses CSV text into a data frame (numbers become numeric columns and `NA` stays missing).
- **Clean**: drop rows with missing values using `!is.na()`.
- **Transform**: add computed columns with vectorized arithmetic.
- **Summarise**: totals per group with `tapply()`, top rows with `order()` and `head()`.
- **Reuse and protect**: wrap logic in a function that validates its input with `stop()`, and handle failures with `tryCatch()`.
=== task
Complete the script:
1. Parse `raw_csv` into `sales` with `read.csv(text = raw_csv)`.
2. Remove the rows where `units` is `NA` (keep the result in `sales`).
3. Add `sales$revenue <- sales$units * sales$price`.
4. Write `summarise_region(df, region)`: if `region` is not in `df$region`, `stop("unknown region: ", region)`; otherwise return `list(region = region, orders = <number of rows in that region>, revenue = <their total revenue>)`.
5. Store `tapply(sales$revenue, sales$region, sum)` in `by_region` and auto-print it.
6. Store the 3 highest-revenue rows, with only `product` and `revenue`, in `top3` (use `order()` and `head()`) and auto-print it.
7. Store `summarise_region(sales, "North")` in `north` and print `North: 2 orders, revenue 3800` with `cat(sprintf("%s: %d orders, revenue %d\n", ...))`.
8. Store the error message from `summarise_region(sales, "West")` in `msg` using `tryCatch()`, then print `Error: unknown region: West` with `cat()`.
=== hint
`df[df$region == region, ]` selects the rows for one region. `units` and `price` are whole numbers, so the revenue is an integer and works with `%d`.
=== starter
raw_csv <- "product,region,units,price
Laptop,North,3,900
Mouse,South,25,15
Monitor,North,5,220
Keyboard,East,NA,45
Desk,South,2,310
Chair,East,6,120"

# 1-3: load, clean and add revenue

# 4: summarise_region(df, region)

# 5-8: report

=== solution
raw_csv <- "product,region,units,price
Laptop,North,3,900
Mouse,South,25,15
Monitor,North,5,220
Keyboard,East,NA,45
Desk,South,2,310
Chair,East,6,120"

sales <- read.csv(text = raw_csv)
sales <- sales[!is.na(sales$units), ]
sales$revenue <- sales$units * sales$price

summarise_region <- function(df, region) {
  if (!(region %in% df$region)) {
    stop("unknown region: ", region)
  }
  rows <- df[df$region == region, ]
  list(region = region, orders = nrow(rows), revenue = sum(rows$revenue))
}

by_region <- tapply(sales$revenue, sales$region, sum)
by_region
top3 <- head(sales[order(-sales$revenue), c("product", "revenue")], 3)
top3
north <- summarise_region(sales, "North")
cat(sprintf("%s: %d orders, revenue %d\n", north$region, north$orders, north$revenue))
msg <- tryCatch(summarise_region(sales, "West"), error = function(e) conditionMessage(e))
cat("Error:", msg, "\n")
=== tests
output | Prints the full report | East North South\n  720  3800   995\n  product revenue\n1  Laptop    2700\n3 Monitor    1100\n6   Chair     720\nNorth: 2 orders, revenue 3800\nError: unknown region: West
expr | Requirement 1-2: sales is loaded and the NA row is gone | $r('nrow(sales)') === 5 && $r('sum(is.na(sales$units))') === 0
expr | Requirement 3: revenue column is units * price | JSON.stringify($var("sales").revenue) === "[2700,375,1100,620,720]"
expr | Requirement 4: summarise_region returns the right list | $r('summarise_region(sales, "South")$revenue') === 995 && $r('summarise_region(sales, "East")$orders') === 1
expr | Requirement 4: summarise_region rejects unknown regions | $r('tryCatch(summarise_region(sales, "Nowhere"), error = function(e) conditionMessage(e))') === "unknown region: Nowhere"
expr | Requirement 5-6: by_region and top3 are stored | $vec("by_region").length === 3 && $names("top3").join(",") === "product,revenue"
code | Uses read.csv(text = ...), tapply() and tryCatch() | /read\.csv\s*\(\s*text\s*=[\s\S]*tapply\s*\([\s\S]*tryCatch\s*\(/
