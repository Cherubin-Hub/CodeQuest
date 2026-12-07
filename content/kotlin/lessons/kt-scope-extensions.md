---
title: Extension and Scope Functions
kind: theory_practice
xp: 10
---
=== theory
**Extension functions** add new methods to existing types without subclassing:
```kotlin
fun String.slugify(): String = this.trim().lowercase().replace(" ", "-")
```
**Scope functions** execute a block on an object:
- `.let { ... }` — transforms `it` and returns the lambda's result (great with `?.let`)
- `.also { ... }` — runs side effects with `it` and returns the original object
- `.apply { ... }` — configures `this` and returns the original object
=== task
1. Write an extension function `fun String.slugify(): String` that trims spaces, lowercases, and replaces `" "` with `"-"`.
2. Write `fun buildSlug(raw: String?): String` that uses `raw?.let { it.slugify() } ?: "untitled"`.
3. In `main()`:
   - Call `buildSlug("  Kotlin Basics 101 ")` and chain `.also { println("Generated: $it") }`.
   - Print `buildSlug(null)`.
=== hint
Inside `String.slugify()`, `this.trim().lowercase().replace(" ", "-")` handles everything cleanly.
=== starter
// Define fun String.slugify(): String

fun buildSlug(raw: String?): String {
  return ""
}

fun main() {
  // Call buildSlug with .also { ... } and print buildSlug(null)
}
=== solution
fun String.slugify(): String = this.trim().lowercase().replace(" ", "-")

fun buildSlug(raw: String?): String = raw?.let { it.slugify() } ?: "untitled"

fun main() {
  buildSlug("  Kotlin Basics 101 ").also { println("Generated: $it") }
  println(buildSlug(null))
}
=== tests
output | Prints generated slug and null fallback | Generated: kotlin-basics-101\nuntitled
expr | Extension and buildSlug work on extra strings | $call("buildSlug", " Hello World ") === "hello-world" && $call("buildSlug", null) === "untitled"
code | Defines String.slugify extension function | /fun\s+String\.slugify\s*\(/
code | Uses let and also scope functions | /\.let\b[\s\S]*\.also\b/
