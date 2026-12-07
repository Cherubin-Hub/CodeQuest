---
title: any, Type Assertions, and Type Switches
kind: theory_practice
xp: 10
---
=== theory
`any` (an alias for `interface{}`) holds a value of any type. To recover the concrete value safely, use a **comma-ok type assertion** or a **type switch**:
```go
if s, ok := val.(string); ok {
  fmt.Println("string:", s)
}

switch v := val.(type) {
case int:
  fmt.Println("int:", v*2)
case string:
  fmt.Println("str:", v)
default:
  fmt.Println("other")
}
```
=== task
1. Write `describe(x any) string` using a type switch `switch v := x.(type)`:
   - `case int:` -> `fmt.Sprintf("int:%d", v)`
   - `case string:` -> `fmt.Sprintf("str:%s", v)`
   - `case bool:` -> `fmt.Sprintf("bool:%t", v)`
   - `default:` -> `"unknown"`
2. In `main()`:
   - Print `describe(42)`, `describe("go")`, and `describe(true)` on separate lines.
   - Check `var box any = "hello"` with a comma-ok type assertion:
     - `s, ok := box.(string)` and `n, nOk := box.(int)`
     - Print `fmt.Printf("%s %t %d %t\n", s, ok, n, nOk)`.
=== hint
Use `switch v := x.(type)` inside `describe` and `s, ok := box.(string)` in `main()`.
=== starter
package main

import "fmt"

func describe(x any) string {
  // Use switch v := x.(type)
  return ""
}

func main() {
  fmt.Println(describe(42))
  fmt.Println(describe("go"))
  fmt.Println(describe(true))

  var box any = "hello"
  // Perform comma-ok type assertions on box for string and int
  _ = box
}
=== solution
package main

import "fmt"

func describe(x any) string {
  switch v := x.(type) {
  case int:
    return fmt.Sprintf("int:%d", v)
  case string:
    return fmt.Sprintf("str:%s", v)
  case bool:
    return fmt.Sprintf("bool:%t", v)
  default:
    return "unknown"
  }
}

func main() {
  fmt.Println(describe(42))
  fmt.Println(describe("go"))
  fmt.Println(describe(true))

  var box any = "hello"
  s, ok := box.(string)
  n, nOk := box.(int)
  fmt.Printf("%s %t %d %t\n", s, ok, n, nOk)
}
=== tests
output | Prints type switch descriptions and comma-ok assertions | int:42\nstr:go\nbool:true\nhello true 0 false
expr | describe handles unknown types | $call("describe", 3.14) === "unknown"
code | Uses type switch and comma-ok assertion | /\.\(type\)[\s\S]*box\.\(string\)/
