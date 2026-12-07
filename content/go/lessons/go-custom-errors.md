---
title: Custom Error Types and errors.Is
kind: theory_practice
xp: 10
---
=== theory
Any type that implements `Error() string` satisfies Go's built-in `error` interface! You can also define package-level **sentinel errors** and inspect wrapped errors with `errors.Is`:
```go
var ErrNotFound = errors.New("not found")

type FieldError struct {
  Field string
  Msg   string
}
func (e FieldError) Error() string {
  return fmt.Sprintf("%s: %s", e.Field, e.Msg)
}
```
When wrapped with `fmt.Errorf("lookup: %w", ErrNotFound)`, `errors.Is(err, ErrNotFound)` returns `true`.
=== task
1. Define sentinel error `var ErrUnauthorized = errors.New("unauthorized")`.
2. Define `type ValidationError struct { Field string; Reason string }` implementing `Error() string` returning `fmt.Sprintf("%s: %s", e.Field, e.Reason)`.
3. Write `checkAccess(role string) error`:
   - If `role == ""`, return `ValidationError{Field: "role", Reason: "required"}`.
   - If `role != "admin"`, return `fmt.Errorf("access denied: %w", ErrUnauthorized)`.
   - Otherwise return `nil`.
4. In `main()`:
   - Call `err1 := checkAccess("")` and print `err1`.
   - Call `err2 := checkAccess("guest")` and print `err2` and `errors.Is(err2, ErrUnauthorized)` (`true`).
   - Call `err3 := checkAccess("admin")` and print `err3 == nil` (`true`).
=== hint
Implement `func (e ValidationError) Error() string` on `ValidationError` and wrap `ErrUnauthorized` with `%w` in `fmt.Errorf`.
=== starter
package main

import (
  "errors"
  "fmt"
)

var ErrUnauthorized = errors.New("unauthorized")

// Define ValidationError implementing Error() string and checkAccess(role string) error

func main() {
  // Test "", "guest", and "admin"
  _ = errors.Is
  _ = fmt.Println
}
=== solution
package main

import (
  "errors"
  "fmt"
)

var ErrUnauthorized = errors.New("unauthorized")

type ValidationError struct {
  Field  string
  Reason string
}

func (e ValidationError) Error() string {
  return fmt.Sprintf("%s: %s", e.Field, e.Reason)
}

func checkAccess(role string) error {
  if role == "" {
    return ValidationError{Field: "role", Reason: "required"}
  }
  if role != "admin" {
    return fmt.Errorf("access denied: %w", ErrUnauthorized)
  }
  return nil
}

func main() {
  err1 := checkAccess("")
  fmt.Println(err1)

  err2 := checkAccess("guest")
  fmt.Println(err2, errors.Is(err2, ErrUnauthorized))

  err3 := checkAccess("admin")
  fmt.Println(err3 == nil)
}
=== tests
output | Prints ValidationError, wrapped ErrUnauthorized, and nil check | role: required\naccess denied: unauthorized true\ntrue
code | Implements Error() string and uses errors.Is | /Error\s*\(\s*\)\s*string[\s\S]*errors\.Is/
