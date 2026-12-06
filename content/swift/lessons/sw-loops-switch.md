---
title: Loops and Switch
kind: theory_practice
xp: 10
---
=== theory
Swift loops include `for item in collection`, `for n in 1...10 where n % 2 == 0`, and `while`.
Swift's `switch` is exhaustive and does **not** fall through by default—no `break` keyword needed! Cases can match ranges (`90...100`) or multiple values (`"sat", "sun"`).
=== task
1. Write `func grade(_ score: Int) -> String` using `switch score`:
   - `90...100` → `"A"`
   - `80..<90` → `"B"`
   - `70..<80` → `"C"`
   - `default` → `"Review"`
2. Iterate `for s in [95, 82, 60]` and print `"\(s): \(grade(s))"` on each line.
=== hint
Remember `switch` cases in Swift end with `:` and do not need `break`.
=== starter
func grade(_ score: Int) -> String {
  return ""
}

for s in [95, 82, 60] {
  print("\(s): \(grade(s))")
}
=== solution
func grade(_ score: Int) -> String {
  switch score {
  case 90...100:
    return "A"
  case 80..<90:
    return "B"
  case 70..<80:
    return "C"
  default:
    return "Review"
  }
}

for s in [95, 82, 60] {
  print("\(s): \(grade(s))")
}
=== tests
output | Prints letter grades for 95, 82, and 60 | 95: A\n82: B\n60: Review
code | Uses switch statement | /\bswitch\s+score\b/
code | Uses closed range case 90...100 | /\b90\.\.\.100\b/
