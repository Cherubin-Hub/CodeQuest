## Functions
- `f <- function(x, y = 2) { ... }`: the last expression is the return value; `return()` exits early.
- Call positionally or by name: `f(y = 5, x = 1)`.
- Return several results as a list: `list(min = ..., max = ...)`.
- Variables inside a function are local; closures remember their environment and update it with `<<-`.
- Functions are values: pass them around or write them inline as `function(v) v * 2` or `\(v) v * 2`.
