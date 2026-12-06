---
title: Protocols and Extensions
kind: theory_practice
xp: 15
---
=== theory
A `protocol` defines a contract of methods or properties that structs and classes can adopt (`struct Book: Describable`).
An `extension` adds new methods or computed properties to an existing type—even built-in types like `Int` or `String`—without editing the original type!
=== task
1. Define `protocol Describable { func describe() -> String }`.
2. Define `struct Book: Describable` with `var title: String`, `var pages: Int`, and `func describe() -> String` returning `"\(title) (\(pages)p)"`.
3. Write `extension Int` adding `func clamped(min low: Int, max high: Int) -> Int` that returns `low` if `self < low`, `high` if `self > high`, else `self`.
4. Write `extension Book` adding computed property `var isLong: Bool { return pages >= 300 }`.
5. Create `let b = Book(title: "Swift", pages: 320)` and print `"\(b.describe()) \(b.isLong) \(150.clamped(min: 0, max: 100))"`.
=== hint
Inside `extension Int`, refer to the number itself with `self`.
=== starter
protocol Describable {
  func describe() -> String
}

// Define Book: Describable, extension Int, and extension Book

let b = Book(title: "Swift", pages: 320)
print("\(b.describe()) \(b.isLong) \(150.clamped(min: 0, max: 100))")
=== solution
protocol Describable {
  func describe() -> String
}

struct Book: Describable {
  var title: String
  var pages: Int

  func describe() -> String {
    return "\(title) (\(pages)p)"
  }
}

extension Int {
  func clamped(min low: Int, max high: Int) -> Int {
    if self < low { return low }
    if self > high { return high }
    return self
  }
}

extension Book {
  var isLong: Bool {
    return pages >= 300
  }
}

let b = Book(title: "Swift", pages: 320)
print("\(b.describe()) \(b.isLong) \(150.clamped(min: 0, max: 100))")
=== tests
output | Prints Swift (320p) true 100 | Swift (320p) true 100
code | Defines protocol Describable | /\bprotocol\s+Describable\b/
code | Extends Int | /\bextension\s+Int\b/
code | Extends Book | /\bextension\s+Book\b/
