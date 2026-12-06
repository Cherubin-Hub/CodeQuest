---
title: Hello, Swift
kind: theory_practice
xp: 10
---
=== theory
Swift is a modern, type-safe language where statements do not need semicolons `;`. Use `print(...)` to send text to the console:
```swift
print("Hello, World!")
```
You can also pass multiple values to `print`, or add `//` single-line comments.
=== task
Write a Swift script that prints two lines:
1. `Swift 6 Ready`
2. `Welcome to CodeQuest`
=== hint
Call `print("Swift 6 Ready")` on the first line and `print("Welcome to CodeQuest")` on the second line.
=== starter
// Print the two welcome lines here
=== solution
print("Swift 6 Ready")
print("Welcome to CodeQuest")
=== tests
output | Prints both welcome lines | Swift 6 Ready\nWelcome to CodeQuest
code | Uses print() | /\bprint\s*\(/
