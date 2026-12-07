---
title: Generic Functions and Classes
kind: theory_practice
xp: 10
---
=== theory
**Generics** let you write one class or function that works safely with any type `T`:
```kotlin
class Box<T>(val value: T) {
  fun describe(): String = "Box($value)"
}

fun <T> firstOrDefault(items: List<T>, fallback: T): T =
  items.firstOrNull() ?: fallback
```
=== task
1. Define `class Stack<T>`:
   - `private val items = mutableListOf<T>()`
   - `fun push(item: T)` appending `item`
   - `fun popOrNull(): T?` removing and returning the last item (or `null` if empty)
   - `fun peekOrNull(): T?` returning `items.lastOrNull()`
   - `fun size(): Int = items.size`
2. Write generic function `fun <T> swapPair(p: Pair<T, T>): Pair<T, T> = Pair(p.second, p.first)`.
3. In `main()`:
   - Create `val stack = Stack<String>()`, push `"alpha"`, `"beta"`, pop once into `val top`, and print `"Pop=$top Peek=${stack.peekOrNull()} Size=${stack.size()}"`.
   - Print `swapPair(10 to 20)`.
=== hint
Inside `popOrNull()`, check `if (items.isEmpty()) return null`, otherwise `return items.removeAt(items.size - 1)`.
=== starter
class Stack<T> {
  // Implement push, popOrNull, peekOrNull, size
}

// Implement fun <T> swapPair

fun main() {
  // Test Stack<String> and swapPair(10 to 20)
}
=== solution
class Stack<T> {
  private val items = mutableListOf<T>()

  fun push(item: T) {
    items.add(item)
  }

  fun popOrNull(): T? {
    if (items.isEmpty()) return null
    return items.removeAt(items.size - 1)
  }

  fun peekOrNull(): T? = items.lastOrNull()

  fun size(): Int = items.size
}

fun <T> swapPair(p: Pair<T, T>): Pair<T, T> = Pair(p.second, p.first)

fun main() {
  val stack = Stack<String>()
  stack.push("alpha")
  stack.push("beta")
  val top = stack.popOrNull()
  println("Pop=$top Peek=${stack.peekOrNull()} Size=${stack.size()}")
  println(swapPair(10 to 20))
}
=== tests
output | Runs generic Stack<String> and swapPair | Pop=beta Peek=alpha Size=1\n(20, 10)
expr | swapPair works on strings too | $call("swapPair", {first:"a",second:"b"}).first === "b"
code | Uses generic class and generic function | /\bclass\s+Stack\s*<\s*T\s*>[\s\S]*\bfun\s*<\s*T\s*>\s*swapPair/
