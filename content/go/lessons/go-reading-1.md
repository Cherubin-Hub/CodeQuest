---
title: Reading a Multi-File Catalog
kind: theory_practice
xp: 10
---
=== theory
In a multi-file Go package (`package main`), `models.go` defines the domain structs and helper methods, while `main.go` orchestrates them directly without needing extra package prefixes. Read `models.go` first so you know every method and field available.
=== task
Read `models.go` and `main.go`, then complete `main.go`:
1. Iterate over `catalog` with `range`.
2. Keep only items where `p.InStock()` is `true` (appending to `available` or summing directly).
3. Accumulate `grandTotal` using `p.TotalValue()`, and count how many products are in stock (`inStockCount`).
4. Print `"Available: 2, Value: 280"` using `fmt.Printf("Available: %d, Value: %d\n", inStockCount, grandTotal)`.
=== hint
`Product` in `models.go` already defines `InStock() bool` and `TotalValue() int` — call them directly inside `main.go`!
=== starter
==> models.go <==
package main

type Product struct {
  Name  string
  Price int
  Stock int
}

func (p Product) InStock() bool {
  return p.Stock > 0
}

func (p Product) TotalValue() int {
  return p.Price * p.Stock
}

==> main.go <==
package main

import "fmt"

var catalog = []Product{
  {Name: "Keyboard", Price: 80, Stock: 2},
  {Name: "Monitor", Price: 300, Stock: 0},
  {Name: "Mouse", Price: 40, Stock: 3},
}

func main() {
  inStockCount := 0
  grandTotal := 0
  // Loop over catalog, check p.InStock(), add p.TotalValue(), and print summary
  _ = catalog
  fmt.Printf("Available: %d, Value: %d\n", inStockCount, grandTotal)
}
=== solution
==> models.go <==
package main

type Product struct {
  Name  string
  Price int
  Stock int
}

func (p Product) InStock() bool {
  return p.Stock > 0
}

func (p Product) TotalValue() int {
  return p.Price * p.Stock
}

==> main.go <==
package main

import "fmt"

var catalog = []Product{
  {Name: "Keyboard", Price: 80, Stock: 2},
  {Name: "Monitor", Price: 300, Stock: 0},
  {Name: "Mouse", Price: 40, Stock: 3},
}

func main() {
  inStockCount := 0
  grandTotal := 0
  for _, p := range catalog {
    if p.InStock() {
      inStockCount++
      grandTotal += p.TotalValue()
    }
  }
  fmt.Printf("Available: %d, Value: %d\n", inStockCount, grandTotal)
}
=== tests
output | Prints Available: 2, Value: 280 | Available: 2, Value: 280
code | Calls InStock and TotalValue methods from models.go | /p\.InStock\s*\(\s*\)[\s\S]*p\.TotalValue\s*\(\s*\)/
