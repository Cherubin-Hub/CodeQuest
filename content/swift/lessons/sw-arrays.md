---
title: Arrays and Mutations
kind: theory_practice
xp: 10
---
=== theory
Swift arrays (`[String]`, `[Int]`) store ordered collections of the same type. Mutable arrays (`var`) support `.append(...)`, `.remove(at:)`, `.contains(...)`, `.sorted()`, and `.joined(separator:)`.
=== task
Start with `var tasks = ["Plan", "Code", "Test"]`:
1. Append `"Ship"` using `.append(...)`.
2. Remove the first element (`"Plan"`) using `.remove(at: 0)`.
3. Print `tasks.joined(separator: " -> ")` on the first line.
4. Print `"Count: \(tasks.count)"` on the second line.
=== hint
Call `tasks.append("Ship")` then `tasks.remove(at: 0)`.
=== starter
var tasks = ["Plan", "Code", "Test"]

// Append "Ship", remove index 0, and print joined string + count
=== solution
var tasks = ["Plan", "Code", "Test"]
tasks.append("Ship")
tasks.remove(at: 0)
print(tasks.joined(separator: " -> "))
print("Count: \(tasks.count)")
=== tests
output | Prints updated pipeline and count | Code -> Test -> Ship\nCount: 3
code | Uses append() | /\bappend\s*\(/
code | Uses remove(at:) | /\bremove\s*\(\s*at:/
expr | Leaves 3 items starting with Code | $var("tasks").length === 3 && $var("tasks")[0] === "Code" && $var("tasks")[2] === "Ship"
