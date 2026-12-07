---
title: Enum Classes with Properties
kind: theory_practice
xp: 10
---
=== theory
In Kotlin, `enum class` constants are full objects that can hold constructor properties and methods (separated from constants by `;`):
```kotlin
enum class Priority(val weight: Int, val tag: String) {
  LOW(1, "low"),
  HIGH(3, "high");

  fun isUrgent(): Boolean = weight >= 3
}
```
Each constant also has `.name` and `.ordinal`, and `Priority.entries` / `Priority.valueOf("HIGH")` work out of the box.
=== task
1. Define `enum class HttpStatus(val code: Int, val label: String)`:
   - `OK(200, "Success")`
   - `NOT_FOUND(404, "Missing")`
   - `ERROR(500, "Server Error");`
   - Add `fun isSuccess(): Boolean = code in 200..299`.
2. In `main()`:
   - Loop over `HttpStatus.entries` and print `"${s.code} ${s.name}: ${s.label} (ok=${s.isSuccess()})"`.
   - Look up `val parsed = HttpStatus.valueOf("NOT_FOUND")` and print `"Parsed=${parsed.code}"`.
=== hint
Don't forget the semicolon `;` after the last enum entry `ERROR(500, "Server Error");` before defining `fun isSuccess()`.
=== starter
enum class HttpStatus(val code: Int, val label: String) {
  // Define OK, NOT_FOUND, ERROR and fun isSuccess()
}

fun main() {
  // Print each entry in HttpStatus.entries, then print HttpStatus.valueOf("NOT_FOUND").code
}
=== solution
enum class HttpStatus(val code: Int, val label: String) {
  OK(200, "Success"),
  NOT_FOUND(404, "Missing"),
  ERROR(500, "Server Error");

  fun isSuccess(): Boolean = code in 200..299
}

fun main() {
  for (s in HttpStatus.entries) {
    println("${s.code} ${s.name}: ${s.label} (ok=${s.isSuccess()})")
  }
  val parsed = HttpStatus.valueOf("NOT_FOUND")
  println("Parsed=${parsed.code}")
}
=== tests
output | Prints all enum entries and valueOf lookup | 200 OK: Success (ok=true)\n404 NOT_FOUND: Missing (ok=false)\n500 ERROR: Server Error (ok=false)\nParsed=404
code | Uses enum class with entries and valueOf | /\benum\s+class\s+HttpStatus\b[\s\S]*\.entries\b[\s\S]*\.valueOf\s*\(/
