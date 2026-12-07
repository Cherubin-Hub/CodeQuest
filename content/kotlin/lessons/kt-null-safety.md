---
title: Nullable Types, Safe Calls, and Elvis
kind: theory_practice
xp: 10
---
=== theory
Kotlin distinguishes non-null types (`String`) from nullable types (`String?`) at compile time:
- Safe call `?.` runs only when the receiver isn't `null`, otherwise returns `null`: `name?.trim()`
- Elvis operator `?:` supplies a fallback if the left side is `null`: `val display = name ?: "Guest"`
- `?.let { ... }` runs a block only when a value is non-null: `email?.let { println("Sent to $it") }`
=== task
Write `fun formatGreeting(nickname: String?, city: String?): String`:
1. Clean `nickname` safely (`nickname?.trim()?.takeIf { it.isNotEmpty() }`) or fall back with `?: "Traveler"`.
2. Fall back `city ?: "Unknown"`.
3. Return `"Hello, <name> from <city>!"`.
4. In `main()`, print `formatGreeting("  Kai ", "Tokyo")`, `formatGreeting(null, "Seoul")`, and `formatGreeting("   ", null)`.
=== hint
Chain safe calls: `val cleanName = nickname?.trim()?.takeIf { it.isNotEmpty() } ?: "Traveler"`.
=== starter
fun formatGreeting(nickname: String?, city: String?): String {
  return ""
}

fun main() {
  println(formatGreeting("  Kai ", "Tokyo"))
  println(formatGreeting(null, "Seoul"))
  println(formatGreeting("   ", null))
}
=== solution
fun formatGreeting(nickname: String?, city: String?): String {
  val name = nickname?.trim()?.takeIf { it.isNotEmpty() } ?: "Traveler"
  val place = city ?: "Unknown"
  return "Hello, $name from $place!"
}

fun main() {
  println(formatGreeting("  Kai ", "Tokyo"))
  println(formatGreeting(null, "Seoul"))
  println(formatGreeting("   ", null))
}
=== tests
output | Prints formatted greetings with fallbacks | Hello, Kai from Tokyo!\nHello, Traveler from Seoul!\nHello, Traveler from Unknown!
expr | Handles null and blank inputs | $call("formatGreeting", null, null) === "Hello, Traveler from Unknown!" && $call("formatGreeting", "Ada", null) === "Hello, Ada from Unknown!"
code | Uses safe call ?. and Elvis ?: | /\?\.[\s\S]*\?:/
