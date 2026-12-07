---
title: Preconditions: require and check
kind: theory_practice
xp: 10
---
=== theory
Kotlin includes concise built-in precondition functions:
- `require(condition) { "message" }` — validates **caller arguments** (throws `IllegalArgumentException`)
- `check(condition) { "message" }` — validates **object state** (throws `IllegalStateException`)
```kotlin
fun reserveSeats(count: Int) {
  require(count > 0) { "Count must be > 0" }
}
```
=== task
1. Define `class Deployment(val service: String)`:
   - `var locked = false`
   - `fun deploy(replicas: Int): String`:
     - `require(replicas in 1..10) { "Replicas must be 1..10" }`
     - `check(!locked) { "Deployment is locked" }`
     - Set `locked = true` and return `"Deployed $service x$replicas"`.
2. In `main()`:
   - Create `val d = Deployment("auth")`.
   - Call `d.deploy(0)` inside `try/catch (e: IllegalArgumentException)` and print `"ArgErr: ${e.message}"`.
   - Print `d.deploy(3)`.
   - Call `d.deploy(2)` inside `try/catch (e: IllegalStateException)` and print `"StateErr: ${e.message}"`.
=== hint
Call `require(replicas in 1..10) { "Replicas must be 1..10" }` before `check(!locked) { "Deployment is locked" }`.
=== starter
class Deployment(val service: String) {
  var locked = false

  fun deploy(replicas: Int): String {
    return ""
  }
}

fun main() {
  val d = Deployment("auth")
  // Test invalid replicas, valid deploy(3), and locked state error
}
=== solution
class Deployment(val service: String) {
  var locked = false

  fun deploy(replicas: Int): String {
    require(replicas in 1..10) { "Replicas must be 1..10" }
    check(!locked) { "Deployment is locked" }
    locked = true
    return "Deployed $service x$replicas"
  }
}

fun main() {
  val d = Deployment("auth")
  try {
    d.deploy(0)
  } catch (e: IllegalArgumentException) {
    println("ArgErr: ${e.message}")
  }
  println(d.deploy(3))
  try {
    d.deploy(2)
  } catch (e: IllegalStateException) {
    println("StateErr: ${e.message}")
  }
}
=== tests
output | Enforces require and check preconditions | ArgErr: Replicas must be 1..10\nDeployed auth x3\nStateErr: Deployment is locked
code | Uses require and check | /\brequire\s*\([\s\S]*\bcheck\s*\(/
