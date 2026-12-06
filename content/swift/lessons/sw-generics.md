---
title: Generics and Reusable Containers
kind: theory_practice
xp: 15
---
=== theory
**Generics** let you write a single function or type with a placeholder type parameter `<T>` that works safely with any type (`Int`, `String`, structs):
```swift
func firstOrNil<T>(_ list: [T]) -> T? {
  return list.first
}
```
Generic types like `struct Stack<T>` avoid duplicating container logic for every data type.
=== task
1. Write `func swapPair<T>(_ a: T, _ b: T) -> (first: T, second: T)` returning `(first: b, second: a)`.
2. Write `struct Stack<T>` with:
   - `var items: [T] = []`
   - `mutating func push(_ v: T)` appending `v` to `items`
   - `mutating func pop() -> T?` returning `nil` if `items.isEmpty`, otherwise `items.remove(at: items.count - 1)`
   - `func peek() -> T?` returning `items.last`
3. Compute `let swapped = swapPair("A", "B")`, create `var s = Stack()`, push `10` then `20`, `let top = s.pop() ?? 0`, and print `"\(swapped.first)-\(swapped.second) pop=\(top) peek=\(s.peek() ?? 0)"`.
=== hint
Remember `pop()` must be marked `mutating func` because it modifies `items` on a `struct`.
=== starter
// Implement generic swapPair<T> and struct Stack<T>

let swapped = swapPair("A", "B")
var s = Stack()
s.push(10)
s.push(20)
let top = s.pop() ?? 0
print("\(swapped.first)-\(swapped.second) pop=\(top) peek=\(s.peek() ?? 0)")
=== solution
func swapPair<T>(_ a: T, _ b: T) -> (first: T, second: T) {
  return (first: b, second: a)
}

struct Stack<T> {
  var items: [T] = []

  mutating func push(_ v: T) {
    items.append(v)
  }

  mutating func pop() -> T? {
    if items.isEmpty { return nil }
    return items.remove(at: items.count - 1)
  }

  func peek() -> T? {
    return items.last
  }
}

let swapped = swapPair("A", "B")
var s = Stack()
s.push(10)
s.push(20)
let top = s.pop() ?? 0
print("\(swapped.first)-\(swapped.second) pop=\(top) peek=\(s.peek() ?? 0)")
=== tests
output | Prints B-A pop=20 peek=10 | B-A pop=20 peek=10
code | Uses generic <T> syntax | /<T>/
expr | Pops 20 from stack | $var("top") === 20
