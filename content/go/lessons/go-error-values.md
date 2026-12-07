---
title: Explicit Errors: (T, error) and errors.New
kind: theory_practice
xp: 10
---
=== theory
Go does not use `try / catch` exceptions for normal failures. Instead, functions return an `error` as their last return value (`nil` means success):
```go
func divide(a, b int) (int, error) {
  if b == 0 {
    return 0, errors.New("division by zero")
  }
  return a / b, nil
}

if res, err := divide(10, 0); err != nil {
  fmt.Println("error:", err)
} else {
  fmt.Println("ok:", res)
}
```
Use `fmt.Errorf("... %w", err)` to add context around an error.
=== task
1. Write `parsePositive(raw string) (int, error)`:
   - Convert with `n, err := strconv.Atoi(strings.TrimSpace(raw))`. If `err != nil`, return `0, fmt.Errorf("invalid number %q: %w", raw, err)`.
   - If `n <= 0`, return `0, errors.New("must be positive")`.
   - Otherwise return `n, nil`.
2. In `main()`:
   - Test `" 25 "`, `"-3"`, and `"abc"` in a loop:
   - Use `if val, err := parsePositive(input); err != nil { fmt.Println("ERR:", err) } else { fmt.Println("OK:", val) }`.
=== hint
Import `"errors"`, `"fmt"`, `"strconv"`, and `"strings"`. Always return `0, err` on failure and `n, nil` on success.
=== starter
package main

import (
  "errors"
  "fmt"
  "strconv"
  "strings"
)

func parsePositive(raw string) (int, error) {
  // Trim, Atoi, check n <= 0
  _ = errors.New
  _ = strconv.Atoi
  _ = strings.TrimSpace
  return 0, nil
}

func main() {
  inputs := []string{" 25 ", "-3", "abc"}
  // Loop inputs and print OK: <val> or ERR: <err>
  _ = inputs
  _ = fmt.Println
}
=== solution
package main

import (
  "errors"
  "fmt"
  "strconv"
  "strings"
)

func parsePositive(raw string) (int, error) {
  n, err := strconv.Atoi(strings.TrimSpace(raw))
  if err != nil {
    return 0, fmt.Errorf("invalid number %q: %w", raw, err)
  }
  if n <= 0 {
    return 0, errors.New("must be positive")
  }
  return n, nil
}

func main() {
  inputs := []string{" 25 ", "-3", "abc"}
  for _, raw := range inputs {
    if val, err := parsePositive(raw); err != nil {
      fmt.Println("ERR:", err)
    } else {
      fmt.Println("OK:", val)
    }
  }
}
=== tests
output | Prints OK for 25 and contextual errors for -3 and abc | OK: 25\nERR: must be positive\nERR: invalid number "abc": strconv.Atoi: parsing "abc": invalid syntax
expr | parsePositive returns integer on valid input | $call("parsePositive", " 42 ")[0] === 42 && $call("parsePositive", " 42 ")[1] === null
code | Uses errors.New, fmt.Errorf, and if err != nil | /fmt\.Errorf[\s\S]*errors\.New[\s\S]*err\s*!=\s*nil/
