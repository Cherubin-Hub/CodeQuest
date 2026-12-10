---
title: Scope, Closures and Functions as Values
kind: theory_practice
xp: 10
---
=== theory
Variables created inside a function are **local**: they do not change variables outside it.
```r
x <- 1
f <- function() { x <- 2; x }
f()   # [1] 2
x     # still [1] 1
```
A function created inside another function remembers the variables around it: that is a **closure**. Use `<<-` to update a variable from the enclosing function.

Functions are values too, so you can pass them to other functions or write them inline: `function(v) v * 3` (or the shorthand `\(v) v * 3`).
=== task
1. Write `make_counter()` that sets `count <- 0` and returns a function which does `count <<- count + 1` and returns `count`. Create `tick <- make_counter()` and auto-print `tick()` twice.
2. Set `x <- 10`, write `change_x()` that assigns `x <- 99` inside and returns `x`, then auto-print `change_x()` and `x`.
3. Write `apply_twice <- function(f, value) f(f(value))` and auto-print `apply_twice(function(v) v * 3, 2)`.
=== hint
The inner function's last line is just `count`, so each call returns the new total.
=== starter
# Build make_counter(), change_x() and apply_twice()

=== solution
make_counter <- function() {
  count <- 0
  function() {
    count <<- count + 1
    count
  }
}
tick <- make_counter()
tick()
tick()
x <- 10
change_x <- function() {
  x <- 99
  x
}
change_x()
x
apply_twice <- function(f, value) f(f(value))
apply_twice(function(v) v * 3, 2)
=== tests
output | Prints 1, 2, 99, 10 and 18 | [1] 1\n[1] 2\n[1] 99\n[1] 10\n[1] 18
expr | The global x is unchanged | $var("x") === 10
code | Uses <<- | /<<-/
