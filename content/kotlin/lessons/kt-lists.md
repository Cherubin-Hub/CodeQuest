---
title: Lists and MutableLists
kind: theory_practice
xp: 10
---
=== theory
Kotlin separates read-only lists from mutable ones:
- `listOf("a", "b")` — read-only `List<String>`
- `mutableListOf("a", "b")` — `MutableList<String>` with `.add(...)`, `.remove(...)`, `.removeAt(i)`, `list[i] = value`
- Safe lookups: `.first()`, `.last()`, `.getOrNull(i)`, `.size`, `.contains(...)`
=== task
Inside `fun main()`:
1. Create `val queue = mutableListOf("Auth", "Billing", "Search")`.
2. Add `"Cache"` to the end, remove `"Billing"`, and insert `"Metrics"` at index `1` (`queue.add(1, "Metrics")`).
3. Print `"First=${queue.first()} Last=${queue.last()} Size=${queue.size}"`.
4. Print `"Index10=${queue.getOrNull(10) ?: "None"}"`.
=== hint
Use `queue.add("Cache")`, `queue.remove("Billing")`, and `queue.add(1, "Metrics")`.
=== starter
fun main() {
  val queue = mutableListOf("Auth", "Billing", "Search")
  // Mutate queue and print the two summary lines
}
=== solution
fun main() {
  val queue = mutableListOf("Auth", "Billing", "Search")
  queue.add("Cache")
  queue.remove("Billing")
  queue.add(1, "Metrics")
  println("First=${queue.first()} Last=${queue.last()} Size=${queue.size}")
  println("Index10=${queue.getOrNull(10) ?: "None"}")
}
=== tests
output | Mutates MutableList and prints safe bounds | First=Auth Last=Cache Size=4\nIndex10=None
code | Uses mutableListOf and getOrNull | /\bmutableListOf\b[\s\S]*\.getOrNull\s*\(/
