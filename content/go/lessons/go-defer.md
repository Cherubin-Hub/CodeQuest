---
title: Defer and LIFO Cleanup Order
kind: theory_practice
xp: 10
---
=== theory
Go's `defer` statement schedules a function call to run right before the surrounding function returns — even on early `return`.

Two key rules:
1. **LIFO order**: multiple `defer` calls execute in Last-In, First-Out order.
2. **Eager arguments**: arguments to a deferred call are evaluated *immediately* when `defer` runs, not when the function exits:
```go
func trace() {
  stage := "open"
  defer fmt.Println("first:", stage) // captures "open"
  stage = "close"
  defer fmt.Println("second:", stage) // captures "close"
  fmt.Println("work")
}
// Prints: work -> second: close -> first: open
```
=== task
Write a function `runJob(early bool) string`:
- Start with `step := "start"`.
- Defer `fmt.Println("cleanup-1:", step)`.
- Change `step = "done"`.
- Defer `fmt.Println("cleanup-2:", step)`.
- If `early` is `true`, print `"abort"` and `return "aborted"`.
- Otherwise print `"finish"` and `return "completed"`.

In `main()`, print `runJob(true)` then `runJob(false)`.
=== hint
Notice `"cleanup-1: start"` captures `step` before `step = "done"`, and `defer` executes in reverse order (`cleanup-2` before `cleanup-1`) on both the early return and normal return!
=== starter
package main

import "fmt"

func runJob(early bool) string {
  step := "start"
  // Add the two defers, update step = "done" between them, and handle early vs normal return
  _ = step
  return ""
}

func main() {
  fmt.Println(runJob(true))
  fmt.Println(runJob(false))
}
=== solution
package main

import "fmt"

func runJob(early bool) string {
  step := "start"
  defer fmt.Println("cleanup-1:", step)
  step = "done"
  defer fmt.Println("cleanup-2:", step)
  if early {
    fmt.Println("abort")
    return "aborted"
  }
  fmt.Println("finish")
  return "completed"
}

func main() {
  fmt.Println(runJob(true))
  fmt.Println(runJob(false))
}
=== tests
output | Runs defers in LIFO order with eager arg capture | abort\ncleanup-2: done\ncleanup-1: start\naborted\nfinish\ncleanup-2: done\ncleanup-1: start\ncompleted
code | Uses defer twice | /\bdefer\b[\s\S]*\bdefer\b/
