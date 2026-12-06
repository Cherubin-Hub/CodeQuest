---
title: Cleanup with defer and try?
kind: theory_practice
xp: 15
---
=== theory
- `defer { ... }` schedules cleanup statements to run right before exiting the current scope—whether the function returns normally or throws an error!
- `try?` converts a throwing expression into an **Optional**: if an error is thrown, `try?` evaluates to `nil` instead of needing a `do`/`catch` block.
=== task
1. Write `func processFile(_ name: String) throws -> String`:
   - Register `defer { print("Closed [\(name)]") }` at the top.
   - If `name.isEmpty`, `throw "Empty filename"`.
   - Otherwise return `"Read \(name)"`.
2. Call `let ok = try? processFile("notes.txt")` and `let bad = try? processFile("")`.
3. Print `"\(ok ?? "none") | \(bad ?? "none")"`.
=== hint
Because `defer` runs before `processFile` exits, both `"Closed [notes.txt]"` and `"Closed []"` print before the final `print`.
=== starter
func processFile(_ name: String) throws -> String {
  return ""
}

let ok = try? processFile("notes.txt")
let bad = try? processFile("")
print("\(ok ?? "none") | \(bad ?? "none")")
=== solution
func processFile(_ name: String) throws -> String {
  defer {
    print("Closed [\(name)]")
  }
  if name.isEmpty {
    throw "Empty filename"
  }
  return "Read \(name)"
}

let ok = try? processFile("notes.txt")
let bad = try? processFile("")
print("\(ok ?? "none") | \(bad ?? "none")")
=== tests
output | Runs defer on both paths and prints summary | Closed [notes.txt]\nClosed []\nRead notes.txt | none
code | Uses defer cleanup block | /\bdefer\s*\{/
code | Uses optional try? | /\btry\?/
expr | Sets ok to Read notes.txt and bad to nil | $var("ok") === "Read notes.txt" && $var("bad") === null
