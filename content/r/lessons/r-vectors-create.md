---
title: Creating Vectors
kind: theory_practice
xp: 10
---
=== theory
A **vector** is R's basic data structure: an ordered collection of values of one type. Even a single number is a vector of length 1.
```r
c(3, 1, 4)            # combine values: [1] 3 1 4
1:5                   # a sequence: [1] 1 2 3 4 5
seq(0, 20, by = 5)    # [1]  0  5 10 15 20
rep("hi", 2)          # [1] "hi" "hi"
length(c(3, 1, 4))    # [1] 3
```
When numbers have different widths, R right-aligns them, which is why `seq(0, 20, by = 5)` shows extra spaces.
=== task
1. Create `scores <- c(88, 92, 79, 95)` and auto-print `length(scores)`.
2. Auto-print the sequence `1:5`.
3. Auto-print `seq(10, 50, by = 10)`.
4. Auto-print `rep("go", 3)`.
=== hint
Each expression goes on its own line so R prints it.
=== starter
scores <- c(88, 92, 79, 95)
# Print its length, then the three other vectors

=== solution
scores <- c(88, 92, 79, 95)
length(scores)
1:5
seq(10, 50, by = 10)
rep("go", 3)
=== tests
output | Prints the length and the three vectors | [1] 4\n[1] 1 2 3 4 5\n[1] 10 20 30 40 50\n[1] "go" "go" "go"
expr | scores holds four values | $vec("scores").length === 4 && $vec("scores")[3] === 95
code | Uses seq() and rep() | /seq\s*\([\s\S]*rep\s*\(/
