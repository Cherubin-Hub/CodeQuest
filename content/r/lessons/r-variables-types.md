---
title: Variables and Types
kind: theory_practice
xp: 10
---
=== theory
Assign values with the arrow `<-` (you may also see `=`). Names can contain letters, digits, `.` and `_`.
```r
price <- 9.99       # numeric (double)
count <- 3L         # integer: the L suffix
city <- "Lisbon"    # character
open <- TRUE        # logical (TRUE / FALSE)
class(price)        # [1] "numeric"
typeof(count)       # [1] "integer"
```
`class()` tells you what kind of object you have; `typeof()` shows how R stores it. Plain numbers like `30` are doubles, so their class is `"numeric"`.
=== task
1. Create `age` as `30`, `name` as `"Ada"`, `is_student` as `FALSE`, and `count` as the integer `5L`.
2. Auto-print `class()` of each one, in that order (`age`, `name`, `is_student`, `count`).
=== hint
Write `class(age)` on its own line, then the same for the other three variables.
=== starter
# Create the four variables, then print their classes

=== solution
age <- 30
name <- "Ada"
is_student <- FALSE
count <- 5L
class(age)
class(name)
class(is_student)
class(count)
=== tests
output | Prints the four classes | [1] "numeric"\n[1] "character"\n[1] "logical"\n[1] "integer"
expr | Stores the right values | $var("age") === 30 && $var("name") === "Ada" && $var("is_student") === false && $var("count") === 5
expr | count is an integer | $r('typeof(count)') === "integer"
