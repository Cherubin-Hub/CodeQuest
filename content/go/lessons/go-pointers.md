---
title: Pointers, Addresses, and Auto-Dereference
kind: theory_practice
xp: 10
---
=== theory
Go passes arguments **by value** (copying structs and numbers). To mutate a caller's variable or struct, pass a **pointer** (`*T`):
- `&x` takes the memory address of `x` (producing `*T`).
- `*p` dereferences pointer `p` to read or write the underlying value.
- On struct pointers, `p.Field` automatically dereferences `(*p).Field`:
```go
func bump(n *int) { *n++ }

func rename(u *User, name string) { u.Name = name }
```
=== task
1. Define `type Counter struct { Value int }`.
2. Write `addTo(n *int, delta int)` that adds `delta` via `*n += delta`.
3. Write `reset(c *Counter)` that sets `c.Value = 0`.
4. In `main()`:
   - Declare `x := 10`, call `addTo(&x, 5)`.
   - Create `c := Counter{Value: 99}`, call `reset(&c)`.
   - Print `"x=15 c=0"` using `fmt.Printf("x=%d c=%d\n", x, c.Value)`.
=== hint
Pass addresses with `&x` and `&c`. Inside `addTo`, use `*n += delta`.
=== starter
package main

import "fmt"

type Counter struct {
  Value int
}

func addTo(n *int, delta int) {
  // Mutate *n
}

func reset(c *Counter) {
  // Set c.Value = 0
}

func main() {
  x := 10
  c := Counter{Value: 99}
  // Call addTo(&x, 5) and reset(&c), then print
  fmt.Printf("x=%d c=%d\n", x, c.Value)
}
=== solution
package main

import "fmt"

type Counter struct {
  Value int
}

func addTo(n *int, delta int) {
  *n += delta
}

func reset(c *Counter) {
  c.Value = 0
}

func main() {
  x := 10
  c := Counter{Value: 99}
  addTo(&x, 5)
  reset(&c)
  fmt.Printf("x=%d c=%d\n", x, c.Value)
}
=== tests
output | Prints x=15 c=0 | x=15 c=0
code | Uses *T pointer parameters and & address-of | /\*int[\s\S]*\*Counter[\s\S]*&x[\s\S]*&c/
