---
title: Try-Catch Expressions and Throwing
kind: theory_practice
xp: 10
---
=== theory
In Kotlin, `try / catch` is an **expression** that returns either the last expression of the `try` block or the matching `catch` block:
```kotlin
val port = try {
  raw.toInt()
} catch (e: NumberFormatException) {
  8080
}
```
Throw errors with `throw IllegalArgumentException("Invalid port")` (Kotlin does not have checked exceptions).
=== task
1. Write `fun parsePositiveInt(raw: String): Int`:
   - Convert `raw.trim().toInt()`
   - If the parsed number `<= 0`, `throw IllegalArgumentException("Must be positive")`
   - Return the number.
2. Write `fun safePort(raw: String): Int` using a `try / catch` expression that calls `parsePositiveInt(raw)` and falls back to `8080` on `Exception`.
3. In `main()`, print `safePort("3000")`, `safePort("-5")`, and `safePort("abc")`.
=== hint
Return `try { parsePositiveInt(raw) } catch (e: Exception) { 8080 }` inside `safePort`.
=== starter
fun parsePositiveInt(raw: String): Int {
  return 0
}

fun safePort(raw: String): Int {
  return 0
}

fun main() {
  println(safePort("3000"))
  println(safePort("-5"))
  println(safePort("abc"))
}
=== solution
fun parsePositiveInt(raw: String): Int {
  val n = raw.trim().toInt()
  if (n <= 0) {
    throw IllegalArgumentException("Must be positive")
  }
  return n
}

fun safePort(raw: String): Int = try {
  parsePositiveInt(raw)
} catch (e: Exception) {
  8080
}

fun main() {
  println(safePort("3000"))
  println(safePort("-5"))
  println(safePort("abc"))
}
=== tests
output | Parses valid port and falls back to 8080 on errors | 3000\n8080\n8080
expr | safePort handles other inputs | $call("safePort", "9000") === 9000 && $call("safePort", "0") === 8080
code | Uses try/catch expression | /\btry\s*\{[\s\S]*\bcatch\s*\(/
code | Throws IllegalArgumentException | /\bthrow\s+IllegalArgumentException\b/
