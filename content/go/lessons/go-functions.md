---
title: Functions and Multiple Return Values
kind: theory_practice
xp: 10
---
=== theory
Go functions can return **multiple values**, and consecutive parameters of the same type can share a single type annotation:
```go
func divMod(a, b int) (int, int) {
  return a / b, a % b
}

q, r := divMod(17, 5) // 3, 2
onlyQ, _ := divMod(17, 5)
```
Use `_` whenever you intentionally discard one of the returned values.
=== task
1. Write `minMax(nums []int) (int, int)`:
   - If `len(nums) == 0`, return `0, 0`.
   - Otherwise return the minimum and maximum values in `nums`.
2. Write `divMod(a, b int) (int, int)` returning `a / b, a % b`.
3. In `main()`:
   - Call `lo, hi := minMax([]int{14, 3, 29, 8})`.
   - Call `q, _ := divMod(hi, lo)` (ignoring the remainder with `_`).
   - Print `"lo=3 hi=29 q=9"`.
=== hint
Start `lo, hi := nums[0], nums[0]` and iterate `for _, n := range nums[1:]` to update `lo` and `hi`.
=== starter
package main

import "fmt"

// Implement minMax(nums []int) (int, int) and divMod(a, b int) (int, int)

func main() {
  // Call minMax, then divMod(hi, lo) ignoring remainder with _
}
=== solution
package main

import "fmt"

func minMax(nums []int) (int, int) {
  if len(nums) == 0 {
    return 0, 0
  }
  lo, hi := nums[0], nums[0]
  for _, n := range nums[1:] {
    if n < lo {
      lo = n
    }
    if n > hi {
      hi = n
    }
  }
  return lo, hi
}

func divMod(a, b int) (int, int) {
  return a / b, a % b
}

func main() {
  lo, hi := minMax([]int{14, 3, 29, 8})
  q, _ := divMod(hi, lo)
  fmt.Printf("lo=%d hi=%d q=%d\n", lo, hi, q)
}
=== tests
output | Prints lo=3 hi=29 q=9 | lo=3 hi=29 q=9
expr | minMax and divMod return multiple values | $call("minMax", [5, 1, 9])[0] === 1 && $call("minMax", [5, 1, 9])[1] === 9 && $call("divMod", 10, 3)[0] === 3 && $call("divMod", 10, 3)[1] === 1
code | Uses multiple return values and blank identifier _ | /\(\s*int\s*,\s*int\s*\)[\s\S]*q\s*,\s*_\s*:=\s*divMod/
