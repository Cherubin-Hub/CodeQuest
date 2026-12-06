---
title: Reading a Multi-File Inventory
kind: theory_practice
xp: 10
---
=== theory
When reading a multi-file Swift project, inspect model files like `Models.swift` first to understand the structs, computed properties, and helper methods available to `main.swift`.
=== task
Read `Models.swift` and `main.swift`, then complete `main.swift`:
1. Filter `catalog` to items where `stock > 0` into `let available`.
2. Sum `totalValue` across `available` using `.reduce(0) { $0 + $1.totalValue }` into `let grandTotal`.
3. Print `"Available: \(available.count), Value: \(grandTotal)"`.
=== hint
Notice `Product` in `Models.swift` already provides the computed property `totalValue` (`price * stock`)!
=== starter
==> Models.swift <==
struct Product {
  var name: String
  var price: Int
  var stock: Int

  var totalValue: Int {
    return price * stock
  }
}

==> main.swift <==
let catalog = [
  Product(name: "Keyboard", price: 80, stock: 2),
  Product(name: "Monitor", price: 300, stock: 0),
  Product(name: "Mouse", price: 40, stock: 3),
]

// Filter in-stock products, compute grandTotal, and print summary
=== solution
==> Models.swift <==
struct Product {
  var name: String
  var price: Int
  var stock: Int

  var totalValue: Int {
    return price * stock
  }
}

==> main.swift <==
let catalog = [
  Product(name: "Keyboard", price: 80, stock: 2),
  Product(name: "Monitor", price: 300, stock: 0),
  Product(name: "Mouse", price: 40, stock: 3),
]

let available = catalog.filter { $0.stock > 0 }
let grandTotal = available.reduce(0) { $0 + $1.totalValue }
print("Available: \(available.count), Value: \(grandTotal)")
=== tests
output | Prints Available: 2, Value: 280 | Available: 2, Value: 280
expr | Filters 2 available items totaling 280 | $var("available").length === 2 && $var("grandTotal") === 280
code | Uses filter | /\bfilter\b/
code | Uses reduce | /\breduce\b/
