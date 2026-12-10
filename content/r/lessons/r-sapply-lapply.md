---
title: lapply(), sapply() and vapply()
kind: theory_practice
xp: 10
---
=== theory
The apply family runs a function on every element and collects the results:
```r
lapply(1:2, function(n) n * 10)   # always returns a list
sapply(1:3, function(n) n * 10)   # simplifies to a vector: [1] 10 20 30
vapply(1:3, function(n) n * 10, numeric(1))  # like sapply, but checks the type
```
When the input is a named list or a character vector, `sapply()` uses those names for the result. A data frame is a list of columns, so `sapply(df, mean)` gives one value per column.
=== task
1. Create `words <- c("tree", "river", "sky")`. Auto-print `lapply(words, nchar)`, then `sapply(words, nchar)`.
2. Auto-print `sapply(1:4, function(n) n * 10)`.
3. Create `scores <- list(math = c(80, 90), art = c(70, 75, 95))`. Auto-print `sapply(scores, mean)` and `vapply(scores, length, integer(1))`.
=== hint
`sapply(words, nchar)` returns a named vector because `words` is a character vector.
=== starter
words <- c("tree", "river", "sky")
scores <- list(math = c(80, 90), art = c(70, 75, 95))
# Try lapply, sapply and vapply

=== solution
words <- c("tree", "river", "sky")
scores <- list(math = c(80, 90), art = c(70, 75, 95))
lapply(words, nchar)
sapply(words, nchar)
sapply(1:4, function(n) n * 10)
sapply(scores, mean)
vapply(scores, length, integer(1))
=== tests
output | Prints the list, the named lengths, the products, the means and the counts | [[1]]\n[1] 4\n\n[[2]]\n[1] 5\n\n[[3]]\n[1] 3\n\n tree river   sky\n    4     5     3\n[1] 10 20 30 40\nmath  art\n  85   80\nmath  art\n   2    3
code | Uses lapply, sapply and vapply | /lapply\s*\([\s\S]*sapply\s*\([\s\S]*vapply\s*\(/
