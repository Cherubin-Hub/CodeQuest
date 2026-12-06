---
title: Constants and Variables (let & var)
kind: theory_practice
xp: 10
---
=== theory
Swift encourages immutability by default:
- `let` declares a **constant** whose value cannot be reassigned.
- `var` declares a **variable** whose value can change over time.
- Swift infers types (`String`, `Int`, `Double`, `Bool`), or you can annotate them explicitly: `let maxLevel: Int = 50`.
=== task
1. Declare an immutable constant `let appName = "CodeQuest"`.
2. Declare a mutable variable `var score = 10`, then add `15` to it with `score += 15`.
3. Print `appName` and `score` formatted as `CodeQuest: 25`.
=== hint
Use `print("\(appName): \(score)")` after updating `score += 15`.
=== starter
// Declare appName with let, score with var, update score, and print "CodeQuest: 25"
=== solution
let appName = "CodeQuest"
var score = 10
score += 15
print("\(appName): \(score)")
=== tests
output | Prints CodeQuest: 25 | CodeQuest: 25
code | Uses let for appName and var for score | /\blet\s+appName\b[\s\S]*\bvar\s+score\b/
expr | Sets appName and score to expected values | $var("appName") === "CodeQuest" && $var("score") === 25
