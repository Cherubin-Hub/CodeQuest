---
title: Reading a Multi-File Catalog
kind: theory_practice
xp: 10
---
=== theory
When reading a multi-file Kotlin project, inspect model files like `Models.kt` first to understand the `data class` fields, computed properties, and helper methods available to `main.kt`.
=== task
Read `Models.kt` and `main.kt`, then complete `main.kt`:
1. Filter `catalog` to items where `it.stock > 0` into `val available`.
2. Sum `totalValue` across `available` using `.sumOf { it.totalValue }` into `val grandTotal`.
3. Print `"Available: ${available.size}, Value: $grandTotal"`.
=== hint
Notice `Product` in `Models.kt` already exposes the computed property `totalValue` (`price * stock`).
=== starter
==> Models.kt <==
data class Product(val name: String, val price: Int, val stock: Int) {
  val totalValue: Int
    get() = price * stock
}

==> main.kt <==
val catalog = listOf(
  Product("Keyboard", 80, 2),
  Product("Monitor", 300, 0),
  Product("Mouse", 40, 3)
)

fun main() {
  // Filter in-stock products, compute grandTotal with sumOf, and print summary
}
=== solution
==> Models.kt <==
data class Product(val name: String, val price: Int, val stock: Int) {
  val totalValue: Int
    get() = price * stock
}

==> main.kt <==
val catalog = listOf(
  Product("Keyboard", 80, 2),
  Product("Monitor", 300, 0),
  Product("Mouse", 40, 3)
)

fun main() {
  val available = catalog.filter { it.stock > 0 }
  val grandTotal = available.sumOf { it.totalValue }
  println("Available: ${available.size}, Value: $grandTotal")
}
=== tests
output | Prints Available: 2, Value: 280 | Available: 2, Value: 280
code | Uses filter and sumOf | /\.filter\b[\s\S]*\.sumOf\b/
