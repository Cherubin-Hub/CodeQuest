---
title: Filtering and Sorting Rows
kind: theory_practice
xp: 10
---
=== theory
Filter rows with a logical condition and sort them with `order()`:
```r
df[df$price > 10, ]               # rows where price > 10
df[order(df$price), ]             # cheapest first
df[order(-df$price), ]            # most expensive first
subset(df, price > 10, select = c(item, price))
head(df, 2)                       # first 2 rows
```
Rows keep their original **row names** (the numbers on the left) after filtering or sorting, so you can always tell where they came from. `subset()` lets you use column names directly.
=== task
Using the `books` data frame in the starter:
1. Store the rows with more than 400 pages in `long` and auto-print it.
2. Auto-print `title` and `year` sorted by `year` (oldest first).
3. Auto-print `subset(books, year > 1900, select = c(title, pages))`.
4. Auto-print the 2 longest books with `head()` after sorting by `-books$pages`.
=== hint
`books[order(books$year), c("title", "year")]` sorts the rows and picks two columns at once.
=== starter
books <- data.frame(
  title = c("Dune", "Emma", "Ulysses", "Beloved"),
  pages = c(412, 474, 730, 324),
  year = c(1965, 1815, 1922, 1987)
)
# Filter, sort, subset and take the top two

=== solution
books <- data.frame(
  title = c("Dune", "Emma", "Ulysses", "Beloved"),
  pages = c(412, 474, 730, 324),
  year = c(1965, 1815, 1922, 1987)
)
long <- books[books$pages > 400, ]
long
books[order(books$year), c("title", "year")]
subset(books, year > 1900, select = c(title, pages))
head(books[order(-books$pages), ], 2)
=== tests
output | Prints the filtered, sorted and subset tables | title pages year\n1    Dune   412 1965\n2    Emma   474 1815\n3 Ulysses   730 1922\n    title year\n2    Emma 1815\n3 Ulysses 1922\n1    Dune 1965\n4 Beloved 1987\n    title pages\n1    Dune   412\n3 Ulysses   730\n4 Beloved   324\n    title pages year\n3 Ulysses   730 1922\n2    Emma   474 1815
expr | long has three rows | $r('nrow(long)') === 3
code | Uses order() and subset() | /order\s*\([\s\S]*subset\s*\(/
