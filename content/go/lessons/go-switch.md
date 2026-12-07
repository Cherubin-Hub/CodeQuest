---
title: Switch Expressions and Tagless Switch
kind: theory_practice
xp: 10
---
=== theory
Go's `switch` automatically breaks at the end of each matched `case` — no `break` keyword needed! You can match multiple values with commas, or omit the tag entirely for a clean `if / else if` chain:
```go
switch day {
case "sat", "sun":
  fmt.Println("Weekend")
default:
  fmt.Println("Workday")
}

switch {
case temp >= 30:
  fmt.Println("Hot")
default:
  fmt.Println("Mild")
}
```
=== task
1. Write `dayType(day string) string` using an expression `switch` with multi-value `case "sat", "sun":` returning `"weekend"`, and `default:` returning `"workday"`.
2. Write `tempLabel(c int) string` using a **tagless** `switch { ... }`:
   - `c >= 30` -> `"hot"`
   - `c >= 15` -> `"mild"`
   - `default` -> `"cold"`
3. In `main()`, print `dayType("sat")`, `dayType("tue")`, and `tempLabel(22)` on separate lines.
=== hint
For a tagless switch, write `switch {` with no expression between `switch` and `{`, and put boolean conditions in each `case`.
=== starter
package main

import "fmt"

func dayType(day string) string {
  // Expression switch with case "sat", "sun":
  return ""
}

func tempLabel(c int) string {
  // Tagless switch
  return ""
}

func main() {
  fmt.Println(dayType("sat"))
  fmt.Println(dayType("tue"))
  fmt.Println(tempLabel(22))
}
=== solution
package main

import "fmt"

func dayType(day string) string {
  switch day {
  case "sat", "sun":
    return "weekend"
  default:
    return "workday"
  }
}

func tempLabel(c int) string {
  switch {
  case c >= 30:
    return "hot"
  case c >= 15:
    return "mild"
  default:
    return "cold"
  }
}

func main() {
  fmt.Println(dayType("sat"))
  fmt.Println(dayType("tue"))
  fmt.Println(tempLabel(22))
}
=== tests
output | Prints weekend, workday, and mild | weekend\nworkday\nmild
expr | dayType and tempLabel work across cases | $call("dayType", "sun") === "weekend" && $call("tempLabel", 35) === "hot" && $call("tempLabel", 5) === "cold"
code | Uses multi-value case and tagless switch | /case\s+"sat"\s*,\s*"sun"\s*:[\s\S]*\bswitch\s*\{/
