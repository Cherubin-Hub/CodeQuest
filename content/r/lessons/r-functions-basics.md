---
title: Writing Functions
kind: theory_practice
xp: 10
---
=== theory
Create a function with `function(arguments) body` and assign it to a name. The value of the **last expression** is returned automatically:
```r
double_it <- function(x) {
  x * 2
}
double_it(5)       # [1] 10
double_it(1:3)     # vectorized for free: [1] 2 4 6
```
Call with positional arguments, or name them in any order: `f(b = 2, a = 1)`.
=== task
1. Write `square <- function(x)` that returns `x^2`. Auto-print `square(4)` and `square(1:3)`.
2. Write `describe <- function(name, age)` that returns `paste(name, "is", age, "years old")`.
3. Auto-print `describe("Ana", 31)` and `describe(age = 25, name = "Ben")`.
=== hint
No `return()` is needed: the last line of the body is the result.
=== starter
# Define square() and describe(), then call them

=== solution
square <- function(x) {
  x^2
}
square(4)
square(1:3)
describe <- function(name, age) {
  paste(name, "is", age, "years old")
}
describe("Ana", 31)
describe(age = 25, name = "Ben")
=== tests
output | Prints the four results | [1] 16\n[1] 1 4 9\n[1] "Ana is 31 years old"\n[1] "Ben is 25 years old"
expr | square works on any number | $call("square", 7) === 49
expr | describe builds the sentence | $call("describe", "Zoe", 40) === "Zoe is 40 years old"
