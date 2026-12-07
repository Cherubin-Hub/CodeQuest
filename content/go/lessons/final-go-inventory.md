---
title: Challenge: Warehouse Inventory Ledger
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine structs, pointer receivers, `errors.New`, and `fmt.Sprintf` to manage warehouse stock safely.
=== task
1. Define `type StockItem struct { SKU string; Name string; Qty int; UnitPrice int }`:
   - `func (s StockItem) TotalValue() int` returning `s.Qty * s.UnitPrice`.
   - `func (s *StockItem) Restock(amount int) error`: if `amount <= 0`, return `errors.New("invalid restock")`; otherwise add `amount` to `s.Qty` and return `nil`.
   - `func (s *StockItem) Sell(amount int) error`:
     - If `amount <= 0`, return `errors.New("invalid qty")`.
     - If `amount > s.Qty`, return `errors.New("out of stock")`.
     - Subtract `amount` from `s.Qty` and return `nil`.
2. In `main()`:
   - Create `item := StockItem{SKU: "DK-1", Name: "Desk", Qty: 5, UnitPrice: 120}`.
   - Call `item.Restock(3)` and `item.Sell(2)` (`Qty == 6`, `TotalValue() == 720`).
   - Call `if err := item.Sell(20); err != nil { fmt.Println("Error:", err) }`.
   - Print `"Desk: qty=6 value=720"` using `fmt.Printf("%s: qty=%d value=%d\n", item.Name, item.Qty, item.TotalValue())`.
=== hint
Use pointer receivers `(s *StockItem)` on `Restock` and `Sell` so calling `item.Restock(3)` mutates `item.Qty` directly.
=== starter
package main

import (
  "errors"
  "fmt"
)

type StockItem struct {
  SKU       string
  Name      string
  Qty       int
  UnitPrice int
}

// Implement TotalValue(), Restock(amount int) error, and Sell(amount int) error

func main() {
  item := StockItem{SKU: "DK-1", Name: "Desk", Qty: 5, UnitPrice: 120}
  // Restock 3, Sell 2, attempt Sell(20), and print summary
  _ = item
  _ = errors.New
  _ = fmt.Println
}
=== solution
package main

import (
  "errors"
  "fmt"
)

type StockItem struct {
  SKU       string
  Name      string
  Qty       int
  UnitPrice int
}

func (s StockItem) TotalValue() int {
  return s.Qty * s.UnitPrice
}

func (s *StockItem) Restock(amount int) error {
  if amount <= 0 {
    return errors.New("invalid restock")
  }
  s.Qty += amount
  return nil
}

func (s *StockItem) Sell(amount int) error {
  if amount <= 0 {
    return errors.New("invalid qty")
  }
  if amount > s.Qty {
    return errors.New("out of stock")
  }
  s.Qty -= amount
  return nil
}

func main() {
  item := StockItem{SKU: "DK-1", Name: "Desk", Qty: 5, UnitPrice: 120}
  item.Restock(3)
  item.Sell(2)
  if err := item.Sell(20); err != nil {
    fmt.Println("Error:", err)
  }
  fmt.Printf("%s: qty=%d value=%d\n", item.Name, item.Qty, item.TotalValue())
}
=== tests
output | Catches out of stock and mutates qty via pointer receivers | Error: out of stock\nDesk: qty=6 value=720
code | Uses pointer receivers and errors.New | /func\s*\(\s*s\s+\*StockItem\s*\)\s*Restock[\s\S]*func\s*\(\s*s\s+\*StockItem\s*\)\s*Sell[\s\S]*errors\.New/
