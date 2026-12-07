---
title: Ranging Over Slices and Strings
kind: theory_practice
xp: 10
---
=== theory
Use `for index, value := range collection` to iterate slices, arrays, and strings cleanly. If you don't need the index or value, discard it with the blank identifier `_`:
```go
for i, name := range names {
  fmt.Printf("%d:%s\n", i, name)
}

for _, n := range nums {
  total += n
}
```
When ranging over a `string`, Go yields each Unicode `rune` (`for _, r := range "Go"`).
=== task
Inside `func main()`:
1. Given `scores := []int{10, 25, 15, 30}`, use `for i, v := range scores` to find:
   - `sum` of all values (`80`)
   - `bestIdx` and `bestVal` (index and value of the largest element: `3`, `30`)
2. Given `tags := []string{"go", "fast", "typed"}`, use `for _, tag := range tags` to build `upper` slice using `append` or print each index/value — wait: keep it simple: count how many tags have `len(tag) >= 4` into `longCount`.
3. Print `"sum=80 best=3:30 long=2"` using `fmt.Printf("sum=%d best=%d:%d long=%d\n", sum, bestIdx, bestVal, longCount)`.
=== hint
Initialize `bestIdx, bestVal := 0, scores[0]`, then inside `for i, v := range scores` update both if `v > bestVal`.
=== starter
package main

import "fmt"

func main() {
  scores := []int{10, 25, 15, 30}
  tags := []string{"go", "fast", "typed"}

  sum := 0
  bestIdx, bestVal := 0, scores[0]
  // Loop over scores with range

  longCount := 0
  // Loop over tags with _, tag := range tags

  fmt.Printf("sum=%d best=%d:%d long=%d\n", sum, bestIdx, bestVal, longCount)
}
=== solution
package main

import "fmt"

func main() {
  scores := []int{10, 25, 15, 30}
  tags := []string{"go", "fast", "typed"}

  sum := 0
  bestIdx, bestVal := 0, scores[0]
  for i, v := range scores {
    sum += v
    if v > bestVal {
      bestVal = v
      bestIdx = i
    }
  }

  longCount := 0
  for _, tag := range tags {
    if len(tag) >= 4 {
      longCount++
    }
  }

  fmt.Printf("sum=%d best=%d:%d long=%d\n", sum, bestIdx, bestVal, longCount)
}
=== tests
output | Prints sum=80 best=3:30 long=2 | sum=80 best=3:30 long=2
code | Uses range with index and blank identifier _ | /\brange\s+scores\b[\s\S]*_\s*,\s*tag\s*:=\s*range\s+tags\b/
