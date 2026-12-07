---
title: Hello, Kotlin
kind: theory_practice
xp: 10
---
=== theory
Every Kotlin program begins executing inside `fun main()`. Use `println(...)` to print a line to the console — semicolons `;` are optional:
```kotlin
fun main() {
  println("Hello, World!")
}
```
You can also add `//` single-line comments or `/* ... */` multi-line comments.
=== task
Inside `fun main()`, print two lines:
1. `Kotlin Ready`
2. `Welcome to CodeQuest`
=== hint
Call `println("Kotlin Ready")` on the first line inside `main()` and `println("Welcome to CodeQuest")` on the second line.
=== starter
fun main() {
  // Print the two welcome lines here
}
=== solution
fun main() {
  println("Kotlin Ready")
  println("Welcome to CodeQuest")
}
=== tests
output | Prints both welcome lines | Kotlin Ready\nWelcome to CodeQuest
code | Uses println() inside fun main() | /fun\s+main\s*\([^)]*\)[\s\S]*println\s*\(/
