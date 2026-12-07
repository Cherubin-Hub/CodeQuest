---
title: Functional Errors with runCatching
kind: theory_practice
xp: 10
---
=== theory
Instead of verbose `try / catch` blocks, `runCatching { ... }` captures either a success value or an exception into a `Result<T>`:
```kotlin
val res = runCatching { raw.toInt() }
  .getOrElse { -1 }
```
Useful methods on `Result`: `.getOrNull()`, `.getOrDefault(fallback)`, `.getOrElse { err -> ... }`, `.onSuccess { ... }`, `.onFailure { ... }`.
=== task
Write `fun divideSafe(a: Int, b: Int): String`:
1. Use `runCatching`:
   - Inside `runCatching { ... }`, `require(b != 0) { "Division by zero" }` and compute `a / b`.
2. Chain `.onSuccess { ... }` or `.fold({ "OK=$it" }, { "ERR=${it.message}" })` (or `.getOrElse`) so:
   - Success returns `"OK=<quotient>"`
   - Failure returns `"ERR=<message>"`
3. In `main()`, print `divideSafe(20, 4)` and `divideSafe(20, 0)`.
=== hint
`return runCatching { require(b != 0) { "Division by zero" }; a / b }.fold({ "OK=$it" }, { "ERR=${it.message}" })` is clean and concise!
=== starter
fun divideSafe(a: Int, b: Int): String {
  return ""
}

fun main() {
  println(divideSafe(20, 4))
  println(divideSafe(20, 0))
}
=== solution
fun divideSafe(a: Int, b: Int): String {
  return runCatching {
    require(b != 0) { "Division by zero" }
    a / b
  }.fold(
    { "OK=$it" },
    { "ERR=${it.message}" }
  )
}

fun main() {
  println(divideSafe(20, 4))
  println(divideSafe(20, 0))
}
=== tests
output | Prints OK=5 and ERR=Division by zero | OK=5\nERR=Division by zero
expr | divideSafe handles other pairs | $call("divideSafe", 15, 3) === "OK=5" && $call("divideSafe", 7, 0) === "ERR=Division by zero"
code | Uses runCatching | /\brunCatching\s*\{/
