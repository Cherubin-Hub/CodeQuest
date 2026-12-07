---
title: Generic Functions and Structs
kind: theory_practice
xp: 10
---
=== theory
Go 1.18+ **generics** let you parameterize functions and structs with type parameters like `[T any]`:
```go
func FirstOr[T any](items []T, fallback T) T {
  if len(items) == 0 { return fallback }
  return items[0]
}

type Stack[T any] struct {
  items []T
}
func (s *Stack[T]) Push(v T) { s.items = append(s.items, v) }
```
Go infers `T` automatically in most function calls (`FirstOr(nums, 0)`), and you specify `[T]` explicitly when constructing a generic struct (`Stack[string]{}`).
=== task
1. Write `func FirstOr[T any](items []T, fallback T) T` returning `items[0]` or `fallback` if `len(items) == 0`.
2. Define generic `type Stack[T any] struct { items []T }` with:
   - `func (s *Stack[T]) Push(v T)`
   - `func (s *Stack[T]) Pop() (T, bool)` (if empty, declare `var zero T` and return `zero, false`; otherwise pop and return the last element + `true`)
   - `func (s *Stack[T]) Len() int` returning `len(s.items)`
3. In `main()`:
   - Print `FirstOr([]int{}, 99)` and `FirstOr([]string{"alpha", "beta"}, "none")`.
   - Create `st := Stack[string]{}`, push `"one"`, `"two"`, pop once (`v, ok := st.Pop()`), and print `v`, `ok`, `st.Len()`.
=== hint
Inside `Pop()`, write `if len(s.items) == 0 { var zero T; return zero, false }`.
=== starter
package main

import "fmt"

// Implement FirstOr[T any] and Stack[T any]

func main() {
  fmt.Println(FirstOr([]int{}, 99))
  fmt.Println(FirstOr([]string{"alpha", "beta"}, "none"))

  st := Stack[string]{}
  // Push "one", "two", pop once, and print v, ok, st.Len()
  _ = st
}
=== solution
package main

import "fmt"

func FirstOr[T any](items []T, fallback T) T {
  if len(items) == 0 {
    return fallback
  }
  return items[0]
}

type Stack[T any] struct {
  items []T
}

func (s *Stack[T]) Push(v T) {
  s.items = append(s.items, v)
}

func (s *Stack[T]) Pop() (T, bool) {
  if len(s.items) == 0 {
    var zero T
    return zero, false
  }
  top := s.items[len(s.items)-1]
  s.items = s.items[:len(s.items)-1]
  return top, true
}

func (s *Stack[T]) Len() int {
  return len(s.items)
}

func main() {
  fmt.Println(FirstOr([]int{}, 99))
  fmt.Println(FirstOr([]string{"alpha", "beta"}, "none"))

  st := Stack[string]{}
  st.Push("one")
  st.Push("two")
  v, ok := st.Pop()
  fmt.Println(v, ok, st.Len())
}
=== tests
output | Runs generic FirstOr and Stack[string] | 99\nalpha\ntwo true 1
expr | FirstOr returns fallback for empty slice | $call("FirstOr", [], "empty") === "empty" && $call("FirstOr", [7, 8], 0) === 7
code | Uses Go 1.18+ generic function and struct | /func\s+FirstOr\s*\[\s*T\s+any\s*\][\s\S]*type\s+Stack\s*\[\s*T\s+any\s*\]/
