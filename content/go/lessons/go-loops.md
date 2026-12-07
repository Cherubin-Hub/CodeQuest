---
title: For Loops, While-Style, and Break/Continue
kind: theory_practice
xp: 10
---
=== theory
Go has a single loop keyword, `for`, which handles three patterns:
```go
// 1. Classic 3-clause loop
for i := 0; i < 3; i++ { fmt.Println(i) }

// 2. Condition-only ("while") loop
n := 1
for n < 8 { n *= 2 }

// 3. Infinite loop with break / continue
for {
  if done { break }
}
```
=== task
Inside `func main()`:
1. Use a 3-clause `for i := 1; i <= 5; i++` loop to sum odd numbers (`1 + 3 + 5`), skipping even numbers with `continue`, into `oddSum := 0`.
2. Use a condition-only loop starting from `pow := 1` (`for pow < 20`) doubling `pow *= 2` each step (`32`).
3. Use an infinite `for { ... }` loop starting at `x := 10`, incrementing `x++` and breaking with `break` as soon as `x == 13`.
4. Print `oddSum`, `pow`, and `x` with `fmt.Println(oddSum, pow, x)`.
=== hint
In the first loop, add `if i%2 == 0 { continue }` before `oddSum += i`.
=== starter
package main

import "fmt"

func main() {
  oddSum := 0
  // 1. 3-clause loop summing odds from 1..5 using continue

  pow := 1
  // 2. condition-only loop doubling pow while pow < 20

  x := 10
  // 3. infinite for loop breaking when x == 13

  fmt.Println(oddSum, pow, x)
}
=== solution
package main

import "fmt"

func main() {
  oddSum := 0
  for i := 1; i <= 5; i++ {
    if i%2 == 0 {
      continue
    }
    oddSum += i
  }

  pow := 1
  for pow < 20 {
    pow *= 2
  }

  x := 10
  for {
    if x == 13 {
      break
    }
    x++
  }

  fmt.Println(oddSum, pow, x)
}
=== tests
output | Prints 9 32 13 | 9 32 13
code | Uses continue and break inside for loops | /\bcontinue\b[\s\S]*\bfor\s*\{[\s\S]*\bbreak\b/
