---
title: Mastery: Order Input Validator
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine structs, `strings`, `strconv`, and explicit `(Order, error)` returns into a defensive validation pipeline.
=== task
1. Define `type Order struct { SKU string; Qty int; Price float64 }`.
2. Write `parseOrder(raw string) (Order, error)` expecting `"SKU,qty,price"`:
   - Split `strings.TrimSpace(raw)` on `","`. If `len(parts) != 3`, return `Order{}, errors.New("expected SKU,qty,price")`.
   - `sku := strings.TrimSpace(parts[0])`; if `sku == ""`, return `Order{}, errors.New("empty SKU")`.
   - Parse `qty` with `strconv.Atoi(strings.TrimSpace(parts[1]))`; if `err != nil || qty <= 0`, return `Order{}, errors.New("invalid qty")`.
   - Parse `price` with `strconv.ParseFloat(strings.TrimSpace(parts[2]), 64)`; if `err != nil || price <= 0`, return `Order{}, errors.New("invalid price")`.
   - Return `Order{SKU: sku, Qty: qty, Price: price}, nil`.
3. In `main()`:
   - Process `rows := []string{"DK-1, 3, 49.50", "BK-2, 0, 10.00", "bad"}`.
   - For each row, if `err != nil` print `"ERR: " + err.Error()`, else print `fmt.Sprintf("OK: %s total=%.2f", ord.SKU, float64(ord.Qty)*ord.Price)`.
=== hint
Convert `ord.Qty` with `float64(ord.Qty)` before multiplying by `ord.Price`.
=== starter
package main

import (
  "errors"
  "fmt"
  "strconv"
  "strings"
)

type Order struct {
  SKU   string
  Qty   int
  Price float64
}

func parseOrder(raw string) (Order, error) {
  _ = errors.New
  _ = strconv.Atoi
  _ = strings.Split
  return Order{}, nil
}

func main() {
  rows := []string{"DK-1, 3, 49.50", "BK-2, 0, 10.00", "bad"}
  // Parse each row and print OK or ERR
  _ = rows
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

type Order struct {
  SKU   string
  Qty   int
  Price float64
}

func parseOrder(raw string) (Order, error) {
  parts := strings.Split(strings.TrimSpace(raw), ",")
  if len(parts) != 3 {
    return Order{}, errors.New("expected SKU,qty,price")
  }
  sku := strings.TrimSpace(parts[0])
  if sku == "" {
    return Order{}, errors.New("empty SKU")
  }
  qty, err := strconv.Atoi(strings.TrimSpace(parts[1]))
  if err != nil || qty <= 0 {
    return Order{}, errors.New("invalid qty")
  }
  price, err := strconv.ParseFloat(strings.TrimSpace(parts[2]), 64)
  if err != nil || price <= 0 {
    return Order{}, errors.New("invalid price")
  }
  return Order{SKU: sku, Qty: qty, Price: price}, nil
}

func main() {
  rows := []string{"DK-1, 3, 49.50", "BK-2, 0, 10.00", "bad"}
  for _, row := range rows {
    if ord, err := parseOrder(row); err != nil {
      fmt.Println("ERR:", err.Error())
    } else {
      fmt.Printf("OK: %s total=%.2f\n", ord.SKU, float64(ord.Qty)*ord.Price)
    }
  }
}
=== tests
output | Validates valid and invalid order rows | OK: DK-1 total=148.50\nERR: invalid qty\nERR: expected SKU,qty,price
expr | parseOrder returns valid Order struct | $call("parseOrder", "PEN,2,3.5")[0].SKU === "PEN" && $call("parseOrder", "PEN,2,3.5")[0].Qty === 2 && $call("parseOrder", "PEN,2,3.5")[1] === null
code | Uses ParseFloat, Atoi, and errors.New | /strconv\.Atoi[\s\S]*strconv\.ParseFloat[\s\S]*errors\.New/
