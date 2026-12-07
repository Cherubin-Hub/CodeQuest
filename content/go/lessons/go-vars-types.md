---
title: Variables, Types, and Integer Division
kind: theory_practice
xp: 10
---
=== theory
Inside functions, Go's short variable declaration `:=` declares and initializes a variable with inferred type, while `var` declares explicit types:
```go
name := "Ada"
var age int = 30
var ratio float64 = 3.5
active := true
```
Be careful with division: dividing two `int` values truncates toward zero (`7 / 2 == 3`). Convert operands with `float64(...)` when you want decimal division (`float64(7) / float64(2) == 3.5`).
=== task
Inside `func main()`:
1. Declare `name := "Gopher"` and `var tasks int = 7`.
2. Compute integer division `perWorker := tasks / 2` (`3`).
3. Compute decimal average `avg := float64(tasks) / 2.0` (`3.5`).
4. Print `name`, `perWorker`, and `avg` on one line using `fmt.Println(name, perWorker, avg)`.
=== hint
Use `float64(tasks) / 2.0` so `avg` is a `float64` (`3.5`) rather than integer `3`.
=== starter
package main

import "fmt"

func main() {
  name := "Gopher"
  var tasks int = 7
  // Compute perWorker (int division) and avg (float64 division), then print
}
=== solution
package main

import "fmt"

func main() {
  name := "Gopher"
  var tasks int = 7
  perWorker := tasks / 2
  avg := float64(tasks) / 2.0
  fmt.Println(name, perWorker, avg)
}
=== tests
output | Prints Gopher 3 3.5 | Gopher 3 3.5
code | Uses := and var with float64 conversion | /:=[\s\S]*\bvar\s+tasks\s+int\b[\s\S]*\bfloat64\s*\(/
