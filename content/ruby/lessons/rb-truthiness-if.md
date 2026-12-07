---
title: Truthiness, if/elsif, and unless
kind: theory_practice
xp: 10
---
=== theory
Ruby's **truthiness** rule is famous and simple: **only `nil` and `false` are falsy**. Both `0` and `""` (empty string) are **truthy**!

Ruby also offers `unless` (the opposite of `if`), ternary `cond ? a : b`, and postfix modifiers:
```ruby
puts 0 ? "truthy" : "falsy"    # truthy!
puts nil ? "truthy" : "falsy"  # falsy!

unless locked
  puts "Unlocked"
end

puts "Ready" if active
```
Use `if ... elsif ... else ... end` for multi-branch conditions (`elsif`, not `else if` or `elif`).
=== task
1. Write a method `def classify(score)` using `if`/`elsif`/`else`/`end`:
   - Return `"Invalid"` if `score.nil?`
   - Return `"Pass"` if `score >= 70`
   - Return `"Retake"` otherwise
2. Test Ruby truthiness by printing:
   - `zero_truthy = 0 ? "zero_is_truthy" : "zero_is_falsy"`
   - `empty_truthy = "" ? "empty_is_truthy" : "empty_is_falsy"`
3. Using `unless` (or postfix `unless`), print `"Access granted"` when `banned = false`.
4. Print `"#{zero_truthy} #{empty_truthy} #{classify(nil)} #{classify(75)} #{classify(50)}"`.
=== hint
Remember `elsif` has no `e`, and `0` and `""` evaluate to true in ternary expressions!
=== starter
def classify(score)
  # Return "Invalid", "Pass", or "Retake"
end

banned = false
# Print "Access granted" unless banned, then print truthiness and classify results
=== solution
def classify(score)
  if score.nil?
    "Invalid"
  elsif score >= 70
    "Pass"
  else
    "Retake"
  end
end

banned = false
puts "Access granted" unless banned

zero_truthy = 0 ? "zero_is_truthy" : "zero_is_falsy"
empty_truthy = "" ? "empty_is_truthy" : "empty_is_falsy"
puts "#{zero_truthy} #{empty_truthy} #{classify(nil)} #{classify(75)} #{classify(50)}"
=== tests
output | Verifies truthiness, unless, and if/elsif/else | Access granted\nzero_is_truthy empty_is_truthy Invalid Pass Retake
expr | Classifies scores accurately | $call("classify", 80) === "Pass" && $call("classify", 40) === "Retake" && $call("classify", null) === "Invalid"
code | Uses elsif and unless | /\belsif\b[\s\S]*\bunless\b|\bunless\b[\s\S]*\belsif\b/
