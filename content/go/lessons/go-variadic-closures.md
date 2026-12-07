---
title: Variadic Functions and Closures
kind: theory_practice
xp: 10
---
=== theory
A **variadic** function accepts zero or more arguments of a type using `...T`, which arrives as a `[]T` slice inside the function. To pass an existing slice, spread it with `slice...`:
```go
func sum(nums ...int) int {
  total := 0
  for _, n := range nums { total += n }
  return total
}

vals := []int{2, 4, 6}
fmt.Println(sum(vals...))
```
Functions are first-class values in Go and can form **closures** that capture and mutate outer variables:
```go
func makeCounter(start int) func() int {
  n := start
  return func() int { n++; return n }
}
```
=== task
1. Write `sum(nums ...int) int` returning the total of all numbers.
2. Write `makeAccumulator(init int) func(int) int` that returns a closure adding its argument to `total` (starting at `init`) and returning the new total.
3. In `main()`:
   - Print `sum(1, 2, 3)` (`6`).
   - Create `extra := []int{10, 20, 30}` and print `sum(extra...)` (`60`).
   - Create `acc := makeAccumulator(100)`, call `acc(15)` and `acc(25)`, and print both results (`115 140`).
=== hint
Inside `makeAccumulator`, declare `total := init` and return `func(delta int) int { total += delta; return total }`.
=== starter
package main

import "fmt"

func sum(nums ...int) int {
  return 0
}

func makeAccumulator(init int) func(int) int {
  return nil
}

func main() {
  extra := []int{10, 20, 30}
  acc := makeAccumulator(100)
  fmt.Println(sum(1, 2, 3))
  fmt.Println(sum(extra...))
  fmt.Println(acc(15), acc(25))
}
=== solution
package main

import "fmt"

func sum(nums ...int) int {
  total := 0
  for _, n := range nums {
    total += n
  }
  return total
}

func makeAccumulator(init int) func(int) int {
  total := init
  return func(delta int) int {
    total += delta
    return total
  }
}

func main() {
  extra := []int{10, 20, 30}
  acc := makeAccumulator(100)
  fmt.Println(sum(1, 2, 3))
  fmt.Println(sum(extra...))
  fmt.Println(acc(15), acc(25))
}
=== tests
output | Prints variadic sums and stateful closure totals | 6\n60\n115 140
expr | sum handles variadic calls | $call("sum", 4, 5, 6) === 15
code | Uses variadic ...int, slice spread, and closure | /\.\.\.int[\s\S]*func\s*\([\s\S]*extra\.\.\./
