---
title: Data Classes, copy, and Equality
kind: theory_practice
xp: 10
---
=== theory
Mark a model `data class` and Kotlin automatically generates:
- Structural `equals()` (`==` compares values, not object references)
- Clean `toString()` (`Book(title=Kotlin, pages=240)`)
- `.copy(...)` to clone an immutable object while overriding selected fields
- Destructuring (`val (title, pages) = book`)
=== task
1. Define `data class Profile(val username: String, val level: Int, val pro: Boolean = false)`.
2. In `main()`:
   - Create `val p1 = Profile("kai", 4)` and `val p2 = Profile("kai", 4)`.
   - Create `val upgraded = p1.copy(level = 5, pro = true)`.
   - Destructure `val (name, lvl, isPro) = upgraded`.
   - Print `"Same=${p1 == p2} Upgraded=$name:$lvl:$isPro"`.
   - Print `upgraded` directly (using generated `toString()`).
=== hint
Use `val upgraded = p1.copy(level = 5, pro = true)` so `p1` stays unchanged!
=== starter
// Define data class Profile

fun main() {
  // Create p1, p2, upgraded via copy(), destructure, and print both lines
}
=== solution
data class Profile(val username: String, val level: Int, val pro: Boolean = false)

fun main() {
  val p1 = Profile("kai", 4)
  val p2 = Profile("kai", 4)
  val upgraded = p1.copy(level = 5, pro = true)
  val (name, lvl, isPro) = upgraded
  println("Same=${p1 == p2} Upgraded=$name:$lvl:$isPro")
  println(upgraded)
}
=== tests
output | Compares data classes, copies, destructures, and prints toString | Same=true Upgraded=kai:5:true\nProfile(username=kai, level=5, pro=true)
code | Uses data class and copy() | /\bdata\s+class\s+Profile\b[\s\S]*\.copy\s*\(/
