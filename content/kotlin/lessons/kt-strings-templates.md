---
title: Strings and Templates
kind: theory_practice
xp: 10
---
=== theory
Kotlin strings support inline **string templates**:
- `$name` inserts a variable's value
- `${expr}` evaluates any expression inside braces
- Triple-quoted raw strings `"""..."""` span multiple lines and pair with `.trimIndent()` to strip shared leading spaces

Common helpers: `.trim()`, `.uppercase()`, `.lowercase()`, `.length`, `.replace(old, new)`.
=== task
Inside `fun main()`:
1. Clean `rawName = "  ada lovelace  "` using `.trim()` and `.uppercase()` into `val user`.
2. Compute `val nextLevel = 3 + 1` inside a string template `${...}` or variable.
3. Build a 2-line raw string with `"""...""".trimIndent()` containing:
   - Line 1: `User: ADA LOVELACE`
   - Line 2: `Next: L4`
4. Print the multi-line banner.
=== hint
Use `val banner = """` followed by `User: $user` and `Next: L${3 + 1}` and end with `""".trimIndent()`.
=== starter
fun main() {
  val rawName = "  ada lovelace  "
  // Clean rawName, build the multi-line banner with trimIndent(), and print it
}
=== solution
fun main() {
  val rawName = "  ada lovelace  "
  val user = rawName.trim().uppercase()
  val banner = """
    User: $user
    Next: L${3 + 1}
  """.trimIndent()
  println(banner)
}
=== tests
output | Prints cleaned 2-line banner | User: ADA LOVELACE\nNext: L4
code | Uses trimIndent on raw string | /"""[\s\S]*"""\.trimIndent\s*\(/
code | Uses string template expression | /\$\{[^}]+\}/
