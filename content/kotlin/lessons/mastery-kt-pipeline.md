---
title: Challenge: Analytics Pipeline
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine extension functions, default arguments, `.filter`, `.groupBy`, `.map`, and `.joinToString` into an **Analytics Pipeline**.
=== task
Given event strings like `"auth:ok"`, `"api:err"`, `"auth:err"`, `"api:ok"`, `"api:ok"`:
1. Write `fun List<String>.countByService(statusFilter: String? = null): Map<String, Int>`:
   - Split each string on `":"` into `(service, status)`.
   - If `statusFilter != null`, keep only entries where `status == statusFilter`.
   - Group by `service` and map values to their count (`.groupBy { ... }.mapValues { it.value.size }`).
2. In `main()`:
   - Given `val events = listOf("auth:ok", "api:err", "auth:err", "api:ok", "api:ok")`.
   - Call `val allCounts = events.countByService()` and `val errCounts = events.countByService(statusFilter = "err")`.
   - Print `"All: auth=${allCounts["auth"]} api=${allCounts["api"]}"`.
   - Print `"Errors: auth=${errCounts["auth"]} api=${errCounts["api"]}"`.
=== hint
Use `.map { it.split(":") }` first so each item is `[service, status]`, then `.filter { statusFilter == null || it[1] == statusFilter }`.
=== starter
fun List<String>.countByService(statusFilter: String? = null): Map<String, Int> {
  return emptyMap()
}

fun main() {
  val events = listOf("auth:ok", "api:err", "auth:err", "api:ok", "api:ok")
  // Compute allCounts and errCounts and print both lines
}
=== solution
fun List<String>.countByService(statusFilter: String? = null): Map<String, Int> {
  return this
    .map { it.split(":") }
    .filter { statusFilter == null || it[1] == statusFilter }
    .groupBy { it[0] }
    .mapValues { it.value.size }
}

fun main() {
  val events = listOf("auth:ok", "api:err", "auth:err", "api:ok", "api:ok")
  val allCounts = events.countByService()
  val errCounts = events.countByService(statusFilter = "err")
  println("All: auth=${allCounts["auth"]} api=${allCounts["api"]}")
  println("Errors: auth=${errCounts["auth"]} api=${errCounts["api"]}")
}
=== tests
output | Prints total and error counts per service | All: auth=2 api=3\nErrors: auth=1 api=1
code | Defines List<String>.countByService extension | /fun\s+List\s*<\s*String\s*>\s*\.countByService/
code | Uses groupBy and mapValues | /\.groupBy\b[\s\S]*\.mapValues\b/
