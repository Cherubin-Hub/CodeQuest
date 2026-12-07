---
title: Collection Operations
kind: theory_practice
xp: 10
---
=== theory
Kotlin's standard library gives collections rich, chainable functional pipelines:
- `.filter { ... }` — keep matching items
- `.map { ... }` — transform each item
- `.sortedBy { ... }` / `.sortedByDescending { ... }` — sort by a key
- `.fold(initial) { acc, item -> ... }` — accumulate with an initial value
- `.groupBy { ... }` — group items into a `Map<K, List<V>>`
- `.joinToString(separator = ", ")` — format into a single `String`
=== task
Inside `fun main()`, given `val scores = listOf("Ada" to 92, "Kai" to 58, "Leo" to 85, "Mia" to 74)`:
1. Filter pairs where `it.second >= 70`.
2. Sort descending by score (`.sortedByDescending { it.second }`).
3. Format passing names with `.joinToString(", ") { "${it.first}:${it.second}" }` into `val summary`.
4. Compute total passing points with `.fold(0) { acc, pair -> acc + pair.second }` into `val total`.
5. Print `"Passing: $summary"` and `"Total: $total"`.
=== hint
Chain `.filter { it.second >= 70 }.sortedByDescending { it.second }` into `val passing`.
=== starter
fun main() {
  val scores = listOf("Ada" to 92, "Kai" to 58, "Leo" to 85, "Mia" to 74)
  // Filter >= 70, sort descending, build summary with joinToString, compute total with fold, and print
}
=== solution
fun main() {
  val scores = listOf("Ada" to 92, "Kai" to 58, "Leo" to 85, "Mia" to 74)
  val passing = scores
    .filter { it.second >= 70 }
    .sortedByDescending { it.second }
  val summary = passing.joinToString(", ") { "${it.first}:${it.second}" }
  val total = passing.fold(0) { acc, p -> acc + p.second }
  println("Passing: $summary")
  println("Total: $total")
}
=== tests
output | Filters, sorts, joins, and folds passing scores | Passing: Ada:92, Leo:85, Mia:74\nTotal: 251
code | Uses filter, sortedByDescending, joinToString, and fold | /\.filter\b[\s\S]*\.sortedByDescending\b[\s\S]*\.joinToString\b[\s\S]*\.fold\b/
