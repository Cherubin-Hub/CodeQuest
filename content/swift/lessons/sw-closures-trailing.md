---
title: Closures and Trailing Syntax
kind: theory_practice
xp: 15
---
=== theory
Closures are self-contained function blocks you can pass as arguments:
```swift
let double = { (n: Int) -> Int in return n * 2 }
```
When a closure is the **final argument** of a function, Swift lets you write it after the parentheses as a **trailing closure** and use shorthand parameters `$0`, `$1`:
```swift
apply(5) { $0 * 2 }
```
=== task
1. Write `func applyTwice(_ value: Int, transform: (Int) -> Int) -> Int` that returns `transform(transform(value))`.
2. Compute `let doubledTwice = applyTwice(3) { $0 * 2 }` (`12`).
3. Write `func repeatRun(_ times: Int, action: (Int) -> Void)` that calls `action(i)` for `i in 1...times`.
4. Call `repeatRun(2) { print("Step \($0)") }` and then `print(doubledTwice)`.
=== hint
Inside `repeatRun`, loop `for i in 1...times { action(i) }`.
=== starter
func applyTwice(_ value: Int, transform: (Int) -> Int) -> Int {
  return value
}

func repeatRun(_ times: Int, action: (Int) -> Void) {
}

let doubledTwice = applyTwice(3) { $0 * 2 }
repeatRun(2) { print("Step \($0)") }
print(doubledTwice)
=== solution
func applyTwice(_ value: Int, transform: (Int) -> Int) -> Int {
  return transform(transform(value))
}

func repeatRun(_ times: Int, action: (Int) -> Void) {
  for i in 1...times {
    action(i)
  }
}

let doubledTwice = applyTwice(3) { $0 * 2 }
repeatRun(2) { print("Step \($0)") }
print(doubledTwice)
=== tests
output | Prints Step 1, Step 2, and 12 | Step 1\nStep 2\n12
expr | Computes doubledTwice as 12 | $var("doubledTwice") === 12
code | Uses trailing closure with $0 | /\$0/
