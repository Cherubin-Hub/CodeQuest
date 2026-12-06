---
title: Challenge: Warehouse Inventory Struct
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine `struct` value semantics, `mutating` methods, computed properties, `throws`, and `.reduce` into a **Warehouse Inventory** model.
=== task
1. Define `struct StockItem`:
   - Stored properties: `var sku: String`, `var name: String`, `var qty: Int`, `var unitPrice: Int`.
   - Computed property: `var totalValue: Int { return qty * unitPrice }`.
   - `mutating func restock(_ amount: Int)` adding `amount` to `qty`.
   - `mutating func sell(_ amount: Int) throws` that throws `"Out of stock"` if `amount > qty` (or `"Invalid qty"` if `amount <= 0`), otherwise subtracts `amount` from `qty`.
2. Create `var desk = StockItem(sku: "DK-1", name: "Desk", qty: 5, unitPrice: 120)` and copy `var backup = desk`.
3. Call `desk.restock(3)` (`qty = 8`), then `try desk.sell(2)` (`qty = 6`) inside `do/catch`.
4. Also test `try desk.sell(20)` in a `do/catch` printing `"Error: \(error)"`.
5. Compute `let diff = desk.totalValue - backup.totalValue` (`720 - 600 = 120`) and print `"Desk=\(desk.qty) Backup=\(backup.qty) Diff=\(diff)"`.
=== hint
Because `StockItem` is a `struct`, `backup` keeps `qty: 5` even after `desk` is restocked and sold.
=== starter
// Implement struct StockItem

var desk = StockItem(sku: "DK-1", name: "Desk", qty: 5, unitPrice: 120)
var backup = desk

// Restock 3, sell 2, attempt selling 20 inside do/catch, and print summary
=== solution
struct StockItem {
  var sku: String
  var name: String
  var qty: Int
  var unitPrice: Int

  var totalValue: Int {
    return qty * unitPrice
  }

  mutating func restock(_ amount: Int) {
    qty += amount
  }

  mutating func sell(_ amount: Int) throws {
    if amount <= 0 {
      throw "Invalid qty"
    }
    if amount > qty {
      throw "Out of stock"
    }
    qty -= amount
  }
}

var desk = StockItem(sku: "DK-1", name: "Desk", qty: 5, unitPrice: 120)
var backup = desk

do {
  desk.restock(3)
  try desk.sell(2)
} catch {
  print("Error: \(error)")
}

do {
  try desk.sell(20)
} catch {
  print("Error: \(error)")
}

let diff = desk.totalValue - backup.totalValue
print("Desk=\(desk.qty) Backup=\(backup.qty) Diff=\(diff)")
=== tests
output | Catches Out of stock and preserves struct value copy | Error: Out of stock\nDesk=6 Backup=5 Diff=120
expr | Preserves desk qty 6 and backup qty 5 | $var("desk").qty === 6 && $var("backup").qty === 5 && $var("diff") === 120
code | Defines struct StockItem | /\bstruct\s+StockItem\b/
code | Uses mutating func | /\bmutating\s+func\b/
code | Marks sell as throws | /\bthrows\b/
