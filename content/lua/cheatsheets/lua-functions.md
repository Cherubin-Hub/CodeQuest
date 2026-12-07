## Functions, Multiple Returns, and Closures
- Define functions with `local function f(a, b) ... end` or anonymous `function(x) return x * 2 end`.
- Functions can return multiple values (`return a, b`), captured by `local x, y = f()`.
- Accept variable arguments with `...`, collect them with `local args = {...}`, and count them with `select("#", ...)`.
- Functions are first-class values and form closures that capture surrounding `local` variables across calls.
- Implement default arguments with `x = x or default` (or explicit `if x == nil then x = default end` when `false` is valid).
