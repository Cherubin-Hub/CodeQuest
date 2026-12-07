---
title: Recap: Cart & Inventory Aggregator
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine `List`, `Set`, `MutableMap`, `Pair`, and destructuring into a **Cart & Inventory Aggregator**.
=== task
Write `fun summarizeOrders(orders: List<Pair<String, Int>>): Pair<Int, Set<String>>`:
1. Accumulate total quantities per SKU in a `mutableMapOf<String, Int>()`.
2. Compute `totalUnits` across all orders and collect unique SKUs into a `Set<String>`.
3. Return `Pair(totalUnits, uniqueSkus)`.
4. In `main()`:
   - Pass `listOf("A1" to 2, "B2" to 1, "A1" to 3, "C3" to 4)` into `summarizeOrders`.
   - Destructure `val (total, skus) = summarizeOrders(...)`.
   - Also build a `totals` map in `main` or print `"Total=$total SKUs=${skus.size}"` and `"List=${skus.joinToString(",")}"`.
=== hint
Iterate `for ((sku, qty) in orders)` to update `counts[sku] = counts.getOrDefault(sku, 0) + qty` and `totalUnits += qty`.
=== starter
fun summarizeOrders(orders: List<Pair<String, Int>>): Pair<Int, Set<String>> {
  return Pair(0, emptySet())
}

fun main() {
  val orders = listOf("A1" to 2, "B2" to 1, "A1" to 3, "C3" to 4)
  // Call summarizeOrders, destructure, and print Total/SKUs and List
}
=== solution
fun summarizeOrders(orders: List<Pair<String, Int>>): Pair<Int, Set<String>> {
  val counts = mutableMapOf<String, Int>()
  var total = 0
  for ((sku, qty) in orders) {
    counts[sku] = counts.getOrDefault(sku, 0) + qty
    total += qty
  }
  return Pair(total, counts.keys)
}

fun main() {
  val orders = listOf("A1" to 2, "B2" to 1, "A1" to 3, "C3" to 4)
  val (total, skus) = summarizeOrders(orders)
  println("Total=$total SKUs=${skus.size}")
  println("List=${skus.joinToString(",")}")
}
=== tests
output | Prints total units and unique SKU summary | Total=10 SKUs=3\nList=A1,B2,C3
expr | Aggregates other order batches accurately | $call("summarizeOrders", [{first:"X",second:4},{first:"X",second:6}]).first === 10
code | Destructures pairs in loop | /for\s*\(\s*\([^)]+\)\s+in\b/
