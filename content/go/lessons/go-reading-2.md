---
title: Tracing a Stateful Store Package
kind: theory_practice
xp: 10
---
=== theory
When reading `store.go` alongside `main.go`, pay attention to **pointer receivers** (`func (s *Cart) ...`) and error-returning methods so you know which operations mutate state in place and which can fail.
=== task
Read `store.go` and `main.go`, then complete `main.go`:
1. Create `cart := NewCart()`.
2. Call `cart.Add("Notebook", 12)` and `cart.Add("Pen", 3)`.
3. Call `if err := cart.ApplyDiscount(5); err != nil { fmt.Println("ERR:", err) }`.
4. Attempt `if err := cart.ApplyDiscount(50); err != nil { fmt.Println("ERR:", err) }` (which exceeds total and returns an error).
5. Print `cart.Summary()`.
=== hint
`NewCart()` returns `*Cart` with an initialized slice and `ApplyDiscount(pctOrAmount)` returns an `error` when `amount > c.Subtotal()`.
=== starter
==> store.go <==
package main

import (
  "errors"
  "fmt"
)

type LineItem struct {
  Name  string
  Price int
}

type Cart struct {
  Items    []LineItem
  Discount int
}

func NewCart() *Cart {
  return &Cart{Items: []LineItem{}}
}

func (c *Cart) Add(name string, price int) {
  c.Items = append(c.Items, LineItem{Name: name, Price: price})
}

func (c *Cart) Subtotal() int {
  total := 0
  for _, it := range c.Items {
    total += it.Price
  }
  return total
}

func (c *Cart) ApplyDiscount(amount int) error {
  if amount <= 0 || amount > c.Subtotal() {
    return errors.New("invalid discount")
  }
  c.Discount += amount
  return nil
}

func (c *Cart) Summary() string {
  return fmt.Sprintf("items=%d total=%d", len(c.Items), c.Subtotal()-c.Discount)
}

==> main.go <==
package main

import "fmt"

func main() {
  cart := NewCart()
  // Add Notebook (12) and Pen (3), apply discount 5, attempt discount 50, print cart.Summary()
  _ = cart
  _ = fmt.Println
}
=== solution
==> store.go <==
package main

import (
  "errors"
  "fmt"
)

type LineItem struct {
  Name  string
  Price int
}

type Cart struct {
  Items    []LineItem
  Discount int
}

func NewCart() *Cart {
  return &Cart{Items: []LineItem{}}
}

func (c *Cart) Add(name string, price int) {
  c.Items = append(c.Items, LineItem{Name: name, Price: price})
}

func (c *Cart) Subtotal() int {
  total := 0
  for _, it := range c.Items {
    total += it.Price
  }
  return total
}

func (c *Cart) ApplyDiscount(amount int) error {
  if amount <= 0 || amount > c.Subtotal() {
    return errors.New("invalid discount")
  }
  c.Discount += amount
  return nil
}

func (c *Cart) Summary() string {
  return fmt.Sprintf("items=%d total=%d", len(c.Items), c.Subtotal()-c.Discount)
}

==> main.go <==
package main

import "fmt"

func main() {
  cart := NewCart()
  cart.Add("Notebook", 12)
  cart.Add("Pen", 3)

  if err := cart.ApplyDiscount(5); err != nil {
    fmt.Println("ERR:", err)
  }
  if err := cart.ApplyDiscount(50); err != nil {
    fmt.Println("ERR:", err)
  }
  fmt.Println(cart.Summary())
}
=== tests
output | Catches invalid discount and prints cart summary | ERR: invalid discount\nitems=2 total=10
code | Uses NewCart, ApplyDiscount, and Summary | /NewCart\s*\(\s*\)[\s\S]*ApplyDiscount[\s\S]*cart\.Summary\s*\(\s*\)/
