---
title: Functions, Defaults, and Named Args
kind: theory_practice
xp: 10
---
=== theory
Kotlin functions support **default parameter values** and **named arguments** at the call site, making calls self-documenting without needing function overloads:
```kotlin
fun formatBadge(label: String, prefix: String = "[", suffix: String = "]"): String =
  "$prefix$label$suffix"

println(formatBadge("VIP"))                     // [VIP]
println(formatBadge("BETA", suffix = "!"))      // [BETA!
```
Short functions can use the `= expr` single-expression syntax.
=== task
1. Define a single-expression or block function `fun buildTicket(title: String, priority: String = "P2", urgent: Boolean = false): String` that returns:
   - `"[URGENT][$priority] $title"` when `urgent` is `true`
   - `"[$priority] $title"` when `urgent` is `false`
2. In `main()`, print:
   - `buildTicket("Fix login")` (using defaults)
   - `buildTicket(title = "DB outage", urgent = true, priority = "P0")` (using named arguments in any order)
=== hint
Use an `if (urgent) "[URGENT][$priority] $title" else "[$priority] $title"` body!
=== starter
// Define buildTicket with defaults priority = "P2" and urgent = false

fun main() {
  // Call buildTicket with defaults and with named arguments
}
=== solution
fun buildTicket(title: String, priority: String = "P2", urgent: Boolean = false): String =
  if (urgent) "[URGENT][$priority] $title" else "[$priority] $title"

fun main() {
  println(buildTicket("Fix login"))
  println(buildTicket(title = "DB outage", urgent = true, priority = "P0"))
}
=== tests
output | Prints default and named-argument tickets | [P2] Fix login\n[URGENT][P0] DB outage
expr | Supports default parameters directly | $call("buildTicket", "Ping") === "[P2] Ping"
code | Uses named arguments | /buildTicket\s*\([^)]*urgent\s*=/
