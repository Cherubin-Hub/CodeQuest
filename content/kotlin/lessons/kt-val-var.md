---
title: Variables: val vs var & Types
kind: theory_practice
xp: 10
---
=== theory
Kotlin encourages immutability with two keywords:
- `val` declares a **read-only** variable (cannot be reassigned).
- `var` declares a **mutable** variable (can be reassigned).

Kotlin infers types automatically, or you can write them explicitly after a colon:
```kotlin
val language: String = "Kotlin"
val version = 2
var score: Int = 95
score += 5
val rating: Double = 4.9
val ready: Boolean = true
```
=== task
Inside `fun main()`:
1. Declare an immutable `val language: String = "Kotlin"`
2. Declare a mutable `var level: Int = 1`, then increment it to `2` (`level += 1` or `level = 2`)
3. Declare `val rating: Double = 4.9` and `val active: Boolean = true`
4. Print: `Kotlin L2 | 4.9 | true`
=== hint
Use `println("$language L$level | $rating | $active")` after updating `level`.
=== starter
fun main() {
  // Declare language, level, rating, active and print the summary
}
=== solution
fun main() {
  val language: String = "Kotlin"
  var level: Int = 1
  level += 1
  val rating: Double = 4.9
  val active: Boolean = true
  println("$language L$level | $rating | $active")
}
=== tests
output | Prints formatted variable summary | Kotlin L2 | 4.9 | true
code | Uses val and var | /\bval\b[\s\S]*\bvar\b/
code | Uses explicit type annotations | /:\s*(String|Int|Double|Boolean)\b/
