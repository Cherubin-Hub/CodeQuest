---
title: Structs, Value Semantics and mutating
kind: theory_practice
xp: 15
---
=== theory
A `struct` in Swift is a **value type**: assigning a struct to another variable creates an independent copy. Structs also get an automatic **memberwise initializer**, and any method that changes a stored property must be marked `mutating func`:
```swift
struct Counter {
  var count: Int = 0
  mutating func increment(by step: Int = 1) {
    count += step
  }
}
```
=== task
1. Define `struct Counter` with `var count: Int = 0` and `mutating func increment(by step: Int = 1)` that adds `step` to `count`.
2. Create `var a = Counter(count: 5)` and copy `var b = a`.
3. Call `b.increment(by: 3)` so `b` becomes `8` while `a` stays `5`.
4. Print `"a=\(a.count), b=\(b.count)"`.
=== hint
Because `Counter` is a `struct`, modifying `b` leaves `a` untouched!
=== starter
// Define struct Counter with count and mutating func increment(by step: Int = 1)

var a = Counter(count: 5)
var b = a
b.increment(by: 3)
print("a=\(a.count), b=\(b.count)")
=== solution
struct Counter {
  var count: Int = 0

  mutating func increment(by step: Int = 1) {
    count += step
  }
}

var a = Counter(count: 5)
var b = a
b.increment(by: 3)
print("a=\(a.count), b=\(b.count)")
=== tests
output | Prints a=5, b=8 proving value semantics | a=5, b=8
code | Defines struct Counter | /\bstruct\s+Counter\b/
code | Uses mutating func | /\bmutating\s+func\b/
expr | Keeps a.count at 5 and b.count at 8 | $var("a").count === 5 && $var("b").count === 8
