---
title: Creating Data Frames
kind: theory_practice
xp: 10
---
=== theory
A **data frame** is a table: a list of equal-length column vectors, one row per observation.
```r
pets <- data.frame(
  name = c("Rex", "Tom"),
  legs = c(4, 4)
)
pets
#   name legs
# 1  Rex    4
# 2  Tom    4
```
Useful tools: `nrow()`, `ncol()`, `names()`, `df$col` for one column, and `df[rows, cols]` for both at once. Leave a side empty to keep everything: `df[2, ]` is the whole second row. A logical vector can select rows: `df[df$legs > 2, "name"]`.
=== task
1. Create `students` with columns `name = c("Ana", "Ben", "Cara")`, `age = c(21, 23, 22)` and `passed = c(TRUE, FALSE, TRUE)`, and auto-print it.
2. Auto-print `nrow(students)`, `ncol(students)`, `names(students)` and `students$age`.
3. Auto-print the second row with `students[2, ]`.
4. Auto-print the names of students who passed with `students[students$passed, "name"]`.
=== hint
Columns are separated by commas inside `data.frame(...)`; text columns stay as character vectors.
=== starter
# Create the students data frame and explore it

=== solution
students <- data.frame(
  name = c("Ana", "Ben", "Cara"),
  age = c(21, 23, 22),
  passed = c(TRUE, FALSE, TRUE)
)
students
nrow(students)
ncol(students)
names(students)
students$age
students[2, ]
students[students$passed, "name"]
=== tests
output | Prints the table, its size, a column, a row and the passing names | name age passed\n1  Ana  21   TRUE\n2  Ben  23  FALSE\n3 Cara  22   TRUE\n[1] 3\n[1] 3\n[1] "name"   "age"    "passed"\n[1] 21 23 22\n  name age passed\n2  Ben  23  FALSE\n[1] "Ana"  "Cara"
expr | students is a data frame with 3 rows | $class("students") === "data.frame" && $r('nrow(students)') === 3
