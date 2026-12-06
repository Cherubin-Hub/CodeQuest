---
title: Computed and Static Properties
kind: theory_practice
xp: 15
---
=== theory
A **computed property** does not store a value—instead it calculates and returns one on demand:
```swift
struct Rectangle {
  var width: Double
  var height: Double
  var area: Double {
    return width * height
  }
}
```
Use `static let` or `static func` for properties and helpers that belong to the type itself (`Rectangle.unitSize`) rather than a single instance.
=== task
Define `struct Rectangle`:
1. Stored properties `var width: Double` and `var height: Double`.
2. Computed property `var area: Double` returning `width * height`.
3. Computed property `var perimeter: Double` returning `2 * (width + height)`.
4. Type constant `static let unitSize = 1.0`.
5. Create `let box = Rectangle(width: 4, height: 5)` and print `"Area: \(box.area), Perim: \(box.perimeter), Unit: \(Rectangle.unitSize)"`.
=== hint
Write computed properties as `var area: Double { return width * height }`.
=== starter
struct Rectangle {
  var width: Double
  var height: Double
  // Add computed area, computed perimeter, and static let unitSize = 1.0
}

let box = Rectangle(width: 4, height: 5)
print("Area: \(box.area), Perim: \(box.perimeter), Unit: \(Rectangle.unitSize)")
=== solution
struct Rectangle {
  var width: Double
  var height: Double
  static let unitSize = 1.0

  var area: Double {
    return width * height
  }

  var perimeter: Double {
    return 2 * (width + height)
  }
}

let box = Rectangle(width: 4, height: 5)
print("Area: \(box.area), Perim: \(box.perimeter), Unit: \(Rectangle.unitSize)")
=== tests
output | Prints Area: 20, Perim: 18, Unit: 1 | Area: 20, Perim: 18, Unit: 1
code | Defines computed property area | /\bvar\s+area\s*:\s*Double\s*\{/
code | Uses static let | /\bstatic\s+let\b/
