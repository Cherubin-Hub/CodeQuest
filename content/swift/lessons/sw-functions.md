---
title: Functions, Labels and Defaults
kind: theory_practice
xp: 10
---
=== theory
Swift functions separate the **external argument label** (used at the call site) from the **internal parameter name** (used inside the body):
```swift
func greet(_ name: String, greeting: String = "Hello") -> String {
  return "\(greeting), \(name)!"
}
greet("Ada")                    // "Hello, Ada!"
greet("Ada", greeting: "Hi")    // "Hi, Ada!"
```
Use `_` to omit the external label, and `= value` for default arguments.
=== task
1. Define `func formatLog(_ message: String, level: String = "INFO", prefix: String = "[App]") -> String` returning `"\(prefix) [\(level)] \(message)"`.
2. Print `formatLog("Started")` using defaults.
3. Print `formatLog("Disk low", level: "WARN", prefix: "[Sys]")` overriding both defaults.
=== hint
Notice `_ message` lets callers pass `"Started"` without a label, while `level:` and `prefix:` use explicit labels.
=== starter
// Define formatLog(_ message: String, level: String = "INFO", prefix: String = "[App]") -> String

print(formatLog("Started"))
print(formatLog("Disk low", level: "WARN", prefix: "[Sys]"))
=== solution
func formatLog(_ message: String, level: String = "INFO", prefix: String = "[App]") -> String {
  return "\(prefix) [\(level)] \(message)"
}

print(formatLog("Started"))
print(formatLog("Disk low", level: "WARN", prefix: "[Sys]"))
=== tests
output | Prints formatted INFO and WARN logs | [App] [INFO] Started\n[Sys] [WARN] Disk low
code | Defines formatLog with _ message and defaults | /\bfunc\s+formatLog\s*\(\s*_\s+message\b/
