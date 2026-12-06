---
title: Early Exit with guard let
kind: theory_practice
xp: 15
---
=== theory
Unlike `if let`, `guard let` unwraps an optional for the **rest of the enclosing function** and handles the failure path early:
```swift
func greet(_ name: String?) -> String {
  guard let valid = name else { return "Hello, Guest" }
  return "Hello, \(valid)"
}
```
You can also validate booleans with `guard level >= 1 else { return "Inactive" }`.
=== task
Implement `func welcomeBanner(_ name: String?, level: Int) -> String`:
1. Use `guard let validName = name else { return "Guest" }`.
2. Use `guard level >= 1 else { return "Inactive" }`.
3. Return `"Welcome \(validName) (Lv.\(level))"`.
4. Print `welcomeBanner(nil, level: 3)`, `welcomeBanner("Mia", level: 0)`, and `welcomeBanner("Mia", level: 4)`.
=== hint
Put both `guard` statements at the top of `welcomeBanner` before the final `return`.
=== starter
func welcomeBanner(_ name: String?, level: Int) -> String {
  return ""
}

print(welcomeBanner(nil, level: 3))
print(welcomeBanner("Mia", level: 0))
print(welcomeBanner("Mia", level: 4))
=== solution
func welcomeBanner(_ name: String?, level: Int) -> String {
  guard let validName = name else {
    return "Guest"
  }
  guard level >= 1 else {
    return "Inactive"
  }
  return "Welcome \(validName) (Lv.\(level))"
}

print(welcomeBanner(nil, level: 3))
print(welcomeBanner("Mia", level: 0))
print(welcomeBanner("Mia", level: 4))
=== tests
output | Prints Guest, Inactive, and Welcome Mia (Lv.4) | Guest\nInactive\nWelcome Mia (Lv.4)
code | Uses guard let | /\bguard\s+let\b/
code | Uses guard condition on level | /\bguard\s+level\b/
