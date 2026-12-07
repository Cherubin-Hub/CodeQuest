---
title: If Expressions and Ranges
kind: theory_practice
xp: 10
---
=== theory
In Kotlin, `if / else` is an **expression** that returns a value — you don't need a ternary `? :` operator:
```kotlin
val status = if (score >= 60) "Pass" else "Retry"
```
Ranges use `..` (inclusive) or `until` / `..<` (half-open), and `in` / `!in` checks membership:
```kotlin
val inRange = 75 in 60..100     // true
val outside = 10 !in 1 until 10 // true
```
=== task
Write a top-level function `fun classifyScore(score: Int): String`:
1. Use an `if / else if / else` expression to return:
   - `"Invalid"` if `score !in 0..100`
   - `"Gold"` if `score in 90..100`
   - `"Pass"` if `score in 60..89`
   - `"Retry"` otherwise
2. In `main()`, print `classifyScore(score)` on separate lines for `105`, `94`, `72`, and `45`.
=== hint
Return the result of `if (score !in 0..100) "Invalid" else if (score in 90..100) "Gold" ...` directly!
=== starter
fun classifyScore(score: Int): String {
  return ""
}

fun main() {
  println(classifyScore(105))
  println(classifyScore(94))
  println(classifyScore(72))
  println(classifyScore(45))
}
=== solution
fun classifyScore(score: Int): String {
  return if (score !in 0..100) {
    "Invalid"
  } else if (score in 90..100) {
    "Gold"
  } else if (score in 60..89) {
    "Pass"
  } else {
    "Retry"
  }
}

fun main() {
  println(classifyScore(105))
  println(classifyScore(94))
  println(classifyScore(72))
  println(classifyScore(45))
}
=== tests
output | Prints all four score classifications | Invalid\nGold\nPass\nRetry
expr | Classifies extra inputs accurately | $call("classifyScore", 90) === "Gold" && $call("classifyScore", 60) === "Pass" && $call("classifyScore", -1) === "Invalid"
code | Uses in / !in with ranges | /!?\bin\b\s+\d+\.\.\d+/
