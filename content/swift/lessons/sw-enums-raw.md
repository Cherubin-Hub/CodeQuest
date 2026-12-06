---
title: Enums, Raw Values and CaseIterable
kind: theory_practice
xp: 15
---
=== theory
An `enum` defines a closed set of named cases. Backing an enum with a raw type (`Int` or `String`) gives every case a `.rawValue`, and conforming to `CaseIterable` unlocks `.allCases`:
```swift
enum Env: String, CaseIterable {
  case dev = "DEV"
  case prod = "PROD"
}
print(Env.prod.rawValue)      // "PROD"
print(Env.allCases.count)     // 2
```
=== task
1. Define `enum Priority: Int, CaseIterable` with `case low = 1, medium = 2, high = 3`.
2. Define `enum Env: String` with `case dev = "DEV", prod = "PROD"`.
3. Write `func label(forLevel p: Priority) -> String` using `switch p` to return `"Low"`, `"Med"`, or `"High"`.
4. Print `"\(label(forLevel: Priority.high)):\(Priority.high.rawValue) \(Env.prod.rawValue) count=\(Priority.allCases.count)"`.
=== hint
Inside `switch p`, match `case .low:`, `case .medium:`, and `case .high:`.
=== starter
// Define Priority: Int, CaseIterable and Env: String

func label(forLevel p: Priority) -> String {
  return ""
}

print("\(label(forLevel: Priority.high)):\(Priority.high.rawValue) \(Env.prod.rawValue) count=\(Priority.allCases.count)")
=== solution
enum Priority: Int, CaseIterable {
  case low = 1, medium = 2, high = 3
}

enum Env: String {
  case dev = "DEV", prod = "PROD"
}

func label(forLevel p: Priority) -> String {
  switch p {
  case .low:
    return "Low"
  case .medium:
    return "Med"
  case .high:
    return "High"
  }
}

print("\(label(forLevel: Priority.high)):\(Priority.high.rawValue) \(Env.prod.rawValue) count=\(Priority.allCases.count)")
=== tests
output | Prints High:3 PROD count=3 | High:3 PROD count=3
code | Defines enum Priority | /\benum\s+Priority\s*:/
code | Reads .rawValue | /\.rawValue\b/
code | Reads .allCases | /\.allCases\b/
