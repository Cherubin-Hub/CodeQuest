---
title: Strings and Interpolation
kind: theory_practice
xp: 10
---
=== theory
Embed any expression inside a string using `\(...)`:
```swift
let name = "Ada"
let greeting = "Hello, \(name) (\(2 + 3))"
```
Strings also offer built-in helpers like `.uppercased()`, `.lowercased()`, `.count`, and `.hasPrefix("...")`. Multi-line strings use triple quotes `"""..."""`.
=== task
Given `let user = "ada"` and `var points = 40`:
1. Create `let badge = "\(user.uppercased()) - \(points + 10) pts"`.
2. Create a two-line multi-line string `let banner` using `"""` containing:
   - `Line 1: \(badge)`
   - `Line 2: Ready`
3. Print `banner`.
=== hint
Keep the lines inside `"""` flush with the left margin so no extra leading spaces are added.
=== starter
let user = "ada"
var points = 40

// Create badge and multi-line banner, then print banner
=== solution
let user = "ada"
var points = 40

let badge = "\(user.uppercased()) - \(points + 10) pts"
let banner = """
Line 1: \(badge)
Line 2: Ready
"""
print(banner)
=== tests
output | Prints the two-line interpolated banner | Line 1: ADA - 50 pts\nLine 2: Ready
code | Uses uppercased() | /\buppercased\s*\(\)/
code | Uses triple-quoted string | /"""/
expr | Computes badge correctly | $var("badge") === "ADA - 50 pts"
