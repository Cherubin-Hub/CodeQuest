---
title: Lambdas and Trailing Syntax
kind: theory_practice
xp: 10
---
=== theory
A **lambda** in Kotlin is enclosed in `{ ... }`:
- Multi-parameter: `{ a, b -> a + b }`
- Single-parameter: uses implicit `it` when `->` is omitted: `{ it * 2 }`
- **Trailing lambda**: if the last argument to a function is a lambda, place it *after* the closing `)` (or omit `()` entirely if it's the only argument!):
```kotlin
fun applyTwice(x: Int, op: (Int) -> Int): Int = op(op(x))
println(applyTwice(3) { it + 5 }) // 13
```
=== task
1. Write `fun transformAll(nums: List<Int>, fn: (Int) -> Int): List<Int>` that maps every element through `fn` (e.g. `nums.map(fn)`).
2. In `main()`:
   - Call `transformAll(listOf(2, 4, 6)) { it * 10 }` using trailing lambda syntax with `it`.
   - Define `val addTax: (Int) -> Int = { price -> price + 5 }` and pass it to `transformAll(listOf(10, 20), addTax)`.
   - Print both resulting lists on separate lines.
=== hint
`transformAll(listOf(2, 4, 6)) { it * 10 }` prints `[20, 40, 60]`.
=== starter
fun transformAll(nums: List<Int>, fn: (Int) -> Int): List<Int> {
  return emptyList()
}

fun main() {
  // Call transformAll with a trailing lambda and with a lambda variable
}
=== solution
fun transformAll(nums: List<Int>, fn: (Int) -> Int): List<Int> = nums.map(fn)

fun main() {
  val scaled = transformAll(listOf(2, 4, 6)) { it * 10 }
  val addTax: (Int) -> Int = { price -> price + 5 }
  val taxed = transformAll(listOf(10, 20), addTax)
  println(scaled)
  println(taxed)
}
=== tests
output | Prints transformed lists | [20, 40, 60]\n[15, 25]
code | Uses trailing lambda with implicit it | /\)\s*\{[^}]*\bit\b[^}]*\}/
