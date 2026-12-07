---
title: Challenge: Warehouse Inventory Data Class
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine `data class` immutability, `.copy()`, computed properties, `require`, and `runCatching` into a **Warehouse Inventory** system.
=== task
1. Define `data class StockItem(val sku: String, val name: String, val qty: Int, val unitPrice: Int)`:
   - Computed property `val totalValue: Int get() = qty * unitPrice`.
   - `fun restock(amount: Int): StockItem` — `require(amount > 0) { "Invalid restock" }` and return `copy(qty = qty + amount)`.
   - `fun sell(amount: Int): StockItem` — `require(amount > 0) { "Invalid qty" }`, `require(amount <= qty) { "Out of stock" }`, and return `copy(qty = qty - amount)`.
2. In `main()`:
   - Create `val initial = StockItem("DK-1", "Desk", 5, 120)`.
   - Compute `val updated = initial.restock(3).sell(2)` (`qty = 6`, `totalValue = 720`).
   - Attempt `updated.sell(20)` inside `runCatching { ... }` and print `"Error: ${it.message}"` in `.onFailure`.
   - Compute `val diff = updated.totalValue - initial.totalValue` (`120`).
   - Print `"Updated=${updated.qty} Initial=${initial.qty} Diff=$diff"`.
=== hint
Because `StockItem` is an immutable `data class`, `restock` and `sell` return new copies via `.copy(...)`, leaving `initial.qty == 5` untouched!
=== starter
data class StockItem(val sku: String, val name: String, val qty: Int, val unitPrice: Int) {
  // Add totalValue, restock(), and sell()
}

fun main() {
  val initial = StockItem("DK-1", "Desk", 5, 120)
  // Restock 3, sell 2, attempt selling 20 inside runCatching, and print summary
}
=== solution
data class StockItem(val sku: String, val name: String, val qty: Int, val unitPrice: Int) {
  val totalValue: Int
    get() = qty * unitPrice

  fun restock(amount: Int): StockItem {
    require(amount > 0) { "Invalid restock" }
    return copy(qty = qty + amount)
  }

  fun sell(amount: Int): StockItem {
    require(amount > 0) { "Invalid qty" }
    require(amount <= qty) { "Out of stock" }
    return copy(qty = qty - amount)
  }
}

fun main() {
  val initial = StockItem("DK-1", "Desk", 5, 120)
  val updated = initial.restock(3).sell(2)
  runCatching { updated.sell(20) }
    .onFailure { println("Error: ${it.message}") }
  val diff = updated.totalValue - initial.totalValue
  println("Updated=${updated.qty} Initial=${initial.qty} Diff=$diff")
}
=== tests
output | Catches Out of stock and preserves immutable data class | Error: Out of stock\nUpdated=6 Initial=5 Diff=120
code | Uses data class with copy() | /\bdata\s+class\s+StockItem\b[\s\S]*\bcopy\s*\(/
code | Uses require and runCatching | /\brequire\b[\s\S]*\brunCatching\b/
