---
title: Conditionals and Ranges
kind: theory_practice
xp: 10
---
=== theory
Swift `if` / `else if` / `else` statements omit parentheses around conditions, and braces `{ ... }` are always required.
Swift also provides expressive range operators:
- `1...5` (**closed range**): includes `1, 2, 3, 4, 5`
- `1..<5` (**half-open range**): includes `1, 2, 3, 4`
=== task
1. Write `func tierLabel(_ score: Int) -> String` returning `"Gold"` if `score >= 90`, `"Silver"` if `score >= 70`, and `"Bronze"` otherwise.
2. Sum the integers in the half-open range `1..<5` into `var sum = 0`.
3. Print `"\(tierLabel(85)) \(sum)"`.
=== hint
Loop with `for n in 1..<5 { sum += n }` (`1 + 2 + 3 + 4 = 10`).
=== starter
func tierLabel(_ score: Int) -> String {
  return ""
}

var sum = 0
// Loop over 1..<5 and print tierLabel(85) and sum
=== solution
func tierLabel(_ score: Int) -> String {
  if score >= 90 {
    return "Gold"
  } else if score >= 70 {
    return "Silver"
  } else {
    return "Bronze"
  }
}

var sum = 0
for n in 1..<5 {
  sum += n
}

print("\(tierLabel(85)) \(sum)")
=== tests
output | Prints Silver 10 | Silver 10
code | Uses half-open range 1..<5 | /1\.\.<5/
expr | Computes sum as 10 | $var("sum") === 10
