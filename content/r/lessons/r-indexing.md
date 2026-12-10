---
title: Indexing Vectors
kind: theory_practice
xp: 10
---
=== theory
Use square brackets to pick elements. R counts from **1**, not 0.
```r
x <- c("a", "b", "c", "d")
x[2]          # [1] "b"
x[c(1, 4)]    # [1] "a" "d"
x[-1]         # everything except the first: [1] "b" "c" "d"
x[length(x)]  # the last element: [1] "d"
```
Vectors can have **names**, and you can index by name:
```r
ages <- c(ana = 31, ben = 25)
ages["ana"]
#  ana
#   31
```
A named vector prints its names above its values.
=== task
1. Create `fruits <- c("apple", "banana", "cherry", "date")`.
2. Auto-print the 2nd fruit, then the 1st and 3rd together with `c(1, 3)`.
3. Auto-print every fruit except the first using a negative index.
4. Auto-print the last fruit using `length()`.
5. Create `ages <- c(ana = 31, ben = 25)` and auto-print `ages["ben"]`.
=== hint
`fruits[-1]` drops the first element; `fruits[length(fruits)]` gets the last.
=== starter
fruits <- c("apple", "banana", "cherry", "date")
ages <- c(ana = 31, ben = 25)
# Index the vectors here

=== solution
fruits <- c("apple", "banana", "cherry", "date")
ages <- c(ana = 31, ben = 25)
fruits[2]
fruits[c(1, 3)]
fruits[-1]
fruits[length(fruits)]
ages["ben"]
=== tests
output | Prints each selection | [1] "banana"\n[1] "apple"  "cherry"\n[1] "banana" "cherry" "date"\n[1] "date"\nben\n 25
code | Uses a negative index | /fruits\s*\[\s*-\s*1\s*\]/
code | Uses length() to find the last element | /fruits\s*\[\s*length\s*\(\s*fruits\s*\)\s*\]/
