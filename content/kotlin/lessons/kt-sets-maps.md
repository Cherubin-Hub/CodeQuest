---
title: Sets, Maps, and the to Infix
kind: theory_practice
xp: 10
---
=== theory
- **Sets** (`setOf`, `mutableSetOf`) automatically discard duplicates and support `.union(...)` and `.intersect(...)`.
- **Maps** (`mapOf`, `mutableMapOf`) pair keys and values with the infix `to` helper:
```kotlin
val scores = mutableMapOf("Ada" to 10, "Kai" to 8)
scores["Ada"] = scores.getOrDefault("Ada", 0) + 5
for ((name, pts) in scores) {
  println("$name: $pts")
}
```
=== task
Inside `fun main()`:
1. Build `val tags = setOf("kotlin", "jvm", "kotlin", "mobile")`.
2. Create `val stock = mutableMapOf("Notebook" to 4, "Pen" to 10)`.
3. Update `"Pen"` to `12`, add `"Marker" to 3`, and read `"Eraser"` safely with `stock.getOrDefault("Eraser", 0)`.
4. Print `"UniqueTags=${tags.size} Pen=${stock["Pen"]} Eraser=${stock.getOrDefault("Eraser", 0)} Keys=${stock.keys.size}"`.
=== hint
Use `stock["Pen"] = 12` and `stock["Marker"] = 3` (or `stock.put(...)`).
=== starter
fun main() {
  // Build tags set and stock mutableMapOf, update entries, and print summary
}
=== solution
fun main() {
  val tags = setOf("kotlin", "jvm", "kotlin", "mobile")
  val stock = mutableMapOf("Notebook" to 4, "Pen" to 10)
  stock["Pen"] = 12
  stock["Marker"] = 3
  val eraser = stock.getOrDefault("Eraser", 0)
  println("UniqueTags=${tags.size} Pen=${stock["Pen"]} Eraser=$eraser Keys=${stock.keys.size}")
}
=== tests
output | Prints Set size and Map counts | UniqueTags=3 Pen=12 Eraser=0 Keys=3
code | Uses setOf and mutableMapOf with to | /\bsetOf\b[\s\S]*\bmutableMapOf\b[\s\S]*\bto\b/
code | Uses getOrDefault | /\.getOrDefault\s*\(/
