---
title: Conditionals and Short if Statements
kind: theory_practice
xp: 10
---
=== theory
Go's `if` statement never uses parentheses around the condition, and braces `{ ... }` are always required. You can also place a short initialization statement before a semicolon `;`:
```go
if score := 85; score >= 80 {
  fmt.Println("Pass:", score)
} else if score >= 60 {
  fmt.Println("Retry:", score)
} else {
  fmt.Println("Fail")
}
```
Variables declared in the `if` initializer stay scoped to the `if` and its `else` branches.
=== task
Write a function `classify(score int) string`:
- If `score < 0 || score > 100`, return `"invalid"`.
- Else if `score >= 90`, return `"A"`.
- Else if `score >= 75`, return `"B"`.
- Else return `"C"`.

Inside `main()`, use an `if` with a short init statement (`if grade := classify(82); grade != "invalid"`) to print `"Grade: B"`, and then print `classify(105)`.
=== hint
Start `classify` with `if score < 0 || score > 100 { return "invalid" }`. In `main()`, write `if grade := classify(82); grade != "invalid" { fmt.Println("Grade:", grade) }`.
=== starter
package main

import "fmt"

func classify(score int) string {
  // Return "invalid", "A", "B", or "C"
  return ""
}

func main() {
  // Use if with short init for 82, and print classify(105)
}
=== solution
package main

import "fmt"

func classify(score int) string {
  if score < 0 || score > 100 {
    return "invalid"
  } else if score >= 90 {
    return "A"
  } else if score >= 75 {
    return "B"
  }
  return "C"
}

func main() {
  if grade := classify(82); grade != "invalid" {
    fmt.Println("Grade:", grade)
  }
  fmt.Println(classify(105))
}
=== tests
output | Prints Grade: B and invalid | Grade: B\ninvalid
expr | classify handles boundary scores | $call("classify", 95) === "A" && $call("classify", 75) === "B" && $call("classify", 50) === "C" && $call("classify", -1) === "invalid"
code | Uses if with short init statement | /\bif\s+grade\s*:=\s*classify/
