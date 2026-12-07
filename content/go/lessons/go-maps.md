---
title: Maps and the Comma-Ok Idiom
kind: theory_practice
xp: 10
---
=== theory
Go's built-in `map[K]V` stores key-value pairs. Initialize maps with a literal or `make(map[K]V)`:
```go
stock := map[string]int{"pen": 4}
stock["book"] = 2

qty, ok := stock["pencil"] // 0, false (comma-ok idiom)
delete(stock, "pen")
fmt.Println(len(stock))
```
Reading a missing key never crashes — it returns the value type's zero value plus `ok == false`.
=== task
Inside `func main()`:
1. Create `ages := make(map[string]int)` and set `"Ada"` to `36`, `"Grace"` to `42`, `"Linus"` to `54`.
2. Update `"Ada"` to `37` and remove `"Linus"` with `delete(ages, "Linus")`.
3. Look up `"Grace"` with comma-ok (`g, gOk := ages["Grace"]`) and `"Linus"` with comma-ok (`l, lOk := ages["Linus"]`).
4. Print:
   - `fmt.Printf("Grace=%d(%t) Linus=%d(%t) len=%d\n", g, gOk, l, lOk, len(ages))`
=== hint
Use `ages := make(map[string]int)` and assign keys with `ages["Ada"] = 36`.
=== starter
package main

import "fmt"

func main() {
  ages := make(map[string]int)
  // Populate Ada, Grace, Linus; update Ada; delete Linus; check Grace and Linus with comma-ok
  _ = ages
}
=== solution
package main

import "fmt"

func main() {
  ages := make(map[string]int)
  ages["Ada"] = 36
  ages["Grace"] = 42
  ages["Linus"] = 54

  ages["Ada"] = 37
  delete(ages, "Linus")

  g, gOk := ages["Grace"]
  l, lOk := ages["Linus"]
  fmt.Printf("Grace=%d(%t) Linus=%d(%t) len=%d\n", g, gOk, l, lOk, len(ages))
}
=== tests
output | Prints Grace=42(true) Linus=0(false) len=2 | Grace=42(true) Linus=0(false) len=2
code | Uses make(map), comma-ok, and delete | /\bmake\s*\(\s*map\[string\]int\s*\)[\s\S]*\bdelete\s*\(/
