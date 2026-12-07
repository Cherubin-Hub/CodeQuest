---
title: Strings, Strconv, and Sort Packages
kind: theory_practice
xp: 10
---
=== theory
Go's standard library provides clean, focused packages for text, conversions, and sorting:
- `strings`: `TrimSpace`, `ToUpper`, `ToLower`, `Split`, `Join`, `Contains`, `HasPrefix`, `HasSuffix`, `ReplaceAll`
- `strconv`: `Atoi(s)` (returns `(int, error)`), `Itoa(n)`
- `sort`: `sort.Ints(s)`, `sort.Strings(s)`, `sort.Slice(s, func(i, j int) bool { ... })`
```go
clean := strings.TrimSpace("  go-101  ")
parts := strings.Split(clean, "-")
num, _ := strconv.Atoi(parts[1])
```
=== task
Inside `func main()`:
1. Normalize `raw := "  alpha, beta, gamma  "`:
   - Trim whitespace with `strings.TrimSpace`, remove spaces with `strings.ReplaceAll(..., " ", "")`, split on `","` with `strings.Split`, then sort with `sort.Strings(items)`.
   - Print `"items:"` followed by `strings.Join(items, "|")` (`"items: alpha|beta|gamma"`).
2. Convert `n, err := strconv.Atoi("42")`: if `err == nil`, print `"code:" + strconv.Itoa(n + 8)` (`"code:50"`).
3. Check `strings.HasPrefix("go-v1", "go-")` and `strings.Contains("go-v1", "v1")` and print both booleans (`true true`).
=== hint
Chain `strings.ReplaceAll(strings.TrimSpace(raw), " ", "")` before `strings.Split(..., ",")`.
=== starter
package main

import (
  "fmt"
  "sort"
  "strconv"
  "strings"
)

func main() {
  raw := "  gamma, alpha, beta  "
  // 1. Trim, remove spaces, split by ",", sort.Strings, join with "|"

  // 2. strconv.Atoi("42") -> add 8 -> strconv.Itoa

  // 3. Print HasPrefix and Contains checks for "go-v1"
  _ = raw
  _ = sort.Strings
  _ = strconv.Itoa
  _ = strings.TrimSpace
  _ = fmt.Println
}
=== solution
package main

import (
  "fmt"
  "sort"
  "strconv"
  "strings"
)

func main() {
  raw := "  gamma, alpha, beta  "
  cleaned := strings.ReplaceAll(strings.TrimSpace(raw), " ", "")
  items := strings.Split(cleaned, ",")
  sort.Strings(items)
  fmt.Println("items:", strings.Join(items, "|"))

  n, err := strconv.Atoi("42")
  if err == nil {
    fmt.Println("code:" + strconv.Itoa(n+8))
  }

  fmt.Println(strings.HasPrefix("go-v1", "go-"), strings.Contains("go-v1", "v1"))
}
=== tests
output | Prints sorted joined items, converted code, and string checks | items: alpha|beta|gamma\ncode:50\ntrue true
code | Uses strings, strconv, and sort packages | /strings\.Split[\s\S]*sort\.Strings[\s\S]*strconv\.Atoi/
