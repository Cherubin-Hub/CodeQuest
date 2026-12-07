---
title: When Expressions and Loops
kind: theory_practice
xp: 10
---
=== theory
`when` is Kotlin's expressive replacement for `switch`. It works as an expression and supports comma-separated values, ranges, and `else`:
```kotlin
val label = when (code) {
  200, 201 -> "OK"
  in 400..499 -> "Client Error"
  else -> "Other"
}
```
`for` loops iterate over ranges (`1..5`), `downTo` (`5 downTo 1`), and `step` (`0..10 step 2`), while `while` repeats while a condition holds.
=== task
Inside `fun main()`:
1. Write a `when` expression over `val codes = listOf(200, 404, 503)` mapping:
   - `200, 201` -> `"OK"`
   - `in 400..499` -> `"Client"`
   - `in 500..599` -> `"Server"`
   - `else` -> `"Unknown"`
   Print `"$c -> $label"` for each code.
2. Use a `for` loop with `downTo` and `step` (`for (n in 6 downTo 2 step 2)`) and print `"Count: $n"` for each number.
=== hint
Put the `when (c) { ... }` inside `for (c in codes)` to compute `val label`.
=== starter
fun main() {
  val codes = listOf(200, 404, 503)
  // Classify each code with when, then count down 6 downTo 2 step 2
}
=== solution
fun main() {
  val codes = listOf(200, 404, 503)
  for (c in codes) {
    val label = when (c) {
      200, 201 -> "OK"
      in 400..499 -> "Client"
      in 500..599 -> "Server"
      else -> "Unknown"
    }
    println("$c -> $label")
  }
  for (n in 6 downTo 2 step 2) {
    println("Count: $n")
  }
}
=== tests
output | Prints mapped HTTP codes and countdown | 200 -> OK\n404 -> Client\n503 -> Server\nCount: 6\nCount: 4\nCount: 2
code | Uses when expression | /\bwhen\s*\(/
code | Uses downTo and step | /\bdownTo\b[\s\S]*\bstep\b/
