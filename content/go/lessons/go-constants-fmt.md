---
title: Constants, iota, Zero Values, and fmt.Printf
kind: theory_practice
xp: 10
---
=== theory
Variables declared without an initializer receive Go's **zero values**: `0` for numbers, `""` for `string`, and `false` for `bool`.

Use `const` with `iota` to generate sequential constants starting from `0`:
```go
const (
  Low = iota
  Medium
  High
)
```
Format values precisely with `fmt.Printf` or `fmt.Sprintf` using verbs: `%s` (string), `%d` (int), `%.2f` (2-decimal float), `%t` (bool), `%v` (default value), `%T` (type), and `%%` (literal `%`).
=== task
1. Define a `const` block with `iota`: `Low`, `Medium`, `High` (`0`, `1`, `2`).
2. Inside `func main()`:
   - Declare uninitialized zero-value variables: `var count int`, `var label string`, `var ready bool`.
   - Declare `rate := 0.875`.
   - Print `"zero: count=0 label=\"\" ready=false"` using `fmt.Printf("zero: count=%d label=%q ready=%t\n", count, label, ready)`.
   - Print `"levels: 0 1 2"` using `fmt.Println("levels:", Low, Medium, High)`.
   - Print `"rate: 0.88 (float64)"` using `fmt.Printf("rate: %.2f (%T)\n", rate, rate)`.
=== hint
Inside `const (...)`, assign `Low = iota` on the first line and just write `Medium` and `High` on the following lines.
=== starter
package main

import "fmt"

// Define const ( Low = iota; Medium; High )

func main() {
  var count int
  var label string
  var ready bool
  rate := 0.875
  // Print zero values, iota levels, and formatted rate
}
=== solution
package main

import "fmt"

const (
  Low = iota
  Medium
  High
)

func main() {
  var count int
  var label string
  var ready bool
  rate := 0.875
  fmt.Printf("zero: count=%d label=%q ready=%t\n", count, label, ready)
  fmt.Println("levels:", Low, Medium, High)
  fmt.Printf("rate: %.2f (%T)\n", rate, rate)
}
=== tests
output | Prints zero values, iota sequence, and formatted float64 | zero: count=0 label="" ready=false\nlevels: 0 1 2\nrate: 0.88 (float64)
code | Uses const with iota and fmt.Printf | /\biota\b[\s\S]*fmt\.Printf\s*\(/
