## Functions, Defer, and Stdlib
- Functions can return multiple values: `func divMod(a, b int) (int, int) { return a / b, a % b }`.
- Variadic functions accept `nums ...int` (a `[]int` slice inside); spread an existing slice with `fn(s...)`.
- Anonymous functions (`func(x int) int { ... }`) are first-class closures that capture outer variables.
- `defer` schedules a call to run in **LIFO** order right before the surrounding function returns; arguments are evaluated when `defer` runs.
- Essential stdlib helpers: `strings` (`TrimSpace`, `ToUpper`, `ToLower`, `Split`, `Join`, `Contains`, `HasPrefix`, `ReplaceAll`), `strconv` (`Atoi`, `Itoa`), and `sort` (`Ints`, `Strings`, `Slice`).
