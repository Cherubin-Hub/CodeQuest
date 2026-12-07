---
title: Challenge: Access Policy Resolver
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine nullable parameters, the Elvis operator `?:`, early `return`, and `when` expressions into an **Access Policy Resolver**.
=== task
Implement `fun accessStatus(user: String?, role: String?, suspended: Boolean): String`:
1. If `suspended` is `true`, return `"Blocked"` immediately.
2. If `user` is `null` or blank (`user.isNullOrBlank()` or `user?.trim()?.isEmpty()`), return `"Anonymous"`.
3. Use `when (role ?: "viewer")`:
   - `"admin"` -> `"$name: Full"`
   - `"editor"` -> `"$name: Edit"`
   - `else` -> `"$name: Read"`
4. In `main()`, print `accessStatus` for:
   - `(null, "admin", false)`
   - `("Kai", "editor", true)`
   - `("Kai", null, false)`
   - `("Ada", "admin", false)`
=== hint
Unwrap the cleaned name first: `val name = user?.trim()?.takeIf { it.isNotEmpty() } ?: return "Anonymous"`.
=== starter
fun accessStatus(user: String?, role: String?, suspended: Boolean): String {
  return ""
}

fun main() {
  println(accessStatus(null, "admin", false))
  println(accessStatus("Kai", "editor", true))
  println(accessStatus("Kai", null, false))
  println(accessStatus("Ada", "admin", false))
}
=== solution
fun accessStatus(user: String?, role: String?, suspended: Boolean): String {
  if (suspended) return "Blocked"
  val name = user?.trim()?.takeIf { it.isNotEmpty() } ?: return "Anonymous"
  return when (role ?: "viewer") {
    "admin" -> "$name: Full"
    "editor" -> "$name: Edit"
    else -> "$name: Read"
  }
}

fun main() {
  println(accessStatus(null, "admin", false))
  println(accessStatus("Kai", "editor", true))
  println(accessStatus("Kai", null, false))
  println(accessStatus("Ada", "admin", false))
}
=== tests
output | Prints all four access policy results | Anonymous\nBlocked\nKai: Read\nAda: Full
expr | Evaluates extra access policy cases | $call("accessStatus", "  ", "admin", false) === "Anonymous" && $call("accessStatus", "Leo", "editor", false) === "Leo: Edit"
code | Uses Elvis operator ?: | /\?:/
code | Uses when expression | /\bwhen\b/
