---
title: Reading Validation and Result Code
kind: theory_practice
xp: 10
---
=== theory
When a helper returns `Result<T>` via `runCatching`, read the parser module (`Parser.kt`) to see what invariants `require` enforces and what data type is returned on success.
=== task
Read `Parser.kt`, then complete `main.kt`:
1. Call `parseUserRow(row)` for each item in `listOf("101,Ada,admin", "bad", "102, ,viewer")`.
2. Print `"OK: ${u.id}:${u.name}:${u.role}"` on success, or `"ERR: ${e.message}"` on failure.
=== hint
Use `.onSuccess { u -> ... }.onFailure { e -> ... }` on the `Result<UserRow>` returned by `parseUserRow(row)`.
=== starter
==> Parser.kt <==
data class UserRow(val id: Int, val name: String, val role: String)

fun parseUserRow(csv: String): Result<UserRow> = runCatching {
  val cols = csv.split(",")
  require(cols.size == 3) { "Expected 3 columns" }
  val id = cols[0].trim().toIntOrNull() ?: throw IllegalArgumentException("Invalid id")
  val name = cols[1].trim()
  require(name.isNotEmpty()) { "Missing name" }
  UserRow(id, name, cols[2].trim())
}

==> main.kt <==
fun main() {
  val rows = listOf("101,Ada,admin", "bad", "102, ,viewer")
  // Call parseUserRow for each row and print OK / ERR
}
=== solution
==> Parser.kt <==
data class UserRow(val id: Int, val name: String, val role: String)

fun parseUserRow(csv: String): Result<UserRow> = runCatching {
  val cols = csv.split(",")
  require(cols.size == 3) { "Expected 3 columns" }
  val id = cols[0].trim().toIntOrNull() ?: throw IllegalArgumentException("Invalid id")
  val name = cols[1].trim()
  require(name.isNotEmpty()) { "Missing name" }
  UserRow(id, name, cols[2].trim())
}

==> main.kt <==
fun main() {
  val rows = listOf("101,Ada,admin", "bad", "102, ,viewer")
  for (row in rows) {
    parseUserRow(row)
      .onSuccess { u -> println("OK: ${u.id}:${u.name}:${u.role}") }
      .onFailure { e -> println("ERR: ${e.message}") }
  }
}
=== tests
output | Prints parsed user and both validation errors | OK: 101:Ada:admin\nERR: Expected 3 columns\nERR: Missing name
code | Uses parseUserRow with onSuccess and onFailure | /\bparseUserRow\s*\([\s\S]*\.onSuccess\b[\s\S]*\.onFailure\b/
