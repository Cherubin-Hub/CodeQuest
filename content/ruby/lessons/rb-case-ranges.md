---
title: Ranges and case Expressions
kind: theory_practice
xp: 10
---
=== theory
Ruby has two range literals:
- `1..5` (two dots) is **inclusive**: `[1, 2, 3, 4, 5]`
- `1...5` (three dots) is **exclusive**: `[1, 2, 3, 4]`
Call `.to_a` to expand a range to an array, or `.include?(n)` to test membership.

`case`/`when`/`else`/`end` matches exact values, comma-separated lists, and ranges cleanly:
```ruby
def tier(points)
  case points
  when 90..100 then "Gold"
  when 70...90 then "Silver"
  when 0, 10   then "Starter"
  else "Bronze"
  end
end
```
=== task
1. Expand `incl = (1..4).to_a` and `excl = (1...4).to_a`.
2. Write `def letter_grade(score)` using `case`/`when`:
   - `90..100` -> `"A"`
   - `80...90` -> `"B"`
   - `70...80` -> `"C"`
   - `0, 1` -> `"Incomplete"`
   - `else` -> `"F"`
3. Print `"Incl=#{incl.join(',')} Excl=#{excl.join(',')} Has3=#{ (1...4).include?(3) } Has4=#{ (1...4).include?(4) }"`.
4. Print `[letter_grade(95), letter_grade(80), letter_grade(79), letter_grade(0), letter_grade(50)].join("-")`.
=== hint
Use `...` for half-open ranges like `80...90` (includes 80 through 89) and `when 0, 1` for multiple exact values.
=== starter
def letter_grade(score)
  # Use case/when with ranges and comma lists
end

# Expand 1..4 and 1...4 and print both summary lines
=== solution
def letter_grade(score)
  case score
  when 90..100 then "A"
  when 80...90 then "B"
  when 70...80 then "C"
  when 0, 1 then "Incomplete"
  else "F"
  end
end

incl = (1..4).to_a
excl = (1...4).to_a

puts "Incl=#{incl.join(',')} Excl=#{excl.join(',')} Has3=#{(1...4).include?(3)} Has4=#{(1...4).include?(4)}"
puts [letter_grade(95), letter_grade(80), letter_grade(79), letter_grade(0), letter_grade(50)].join("-")
=== tests
output | Prints inclusive/exclusive ranges and case results | Incl=1,2,3,4 Excl=1,2,3 Has3=true Has4=false\nA-B-C-Incomplete-F
expr | Evaluates letter_grade for boundaries | $call("letter_grade", 90) === "A" && $call("letter_grade", 89) === "B" && $call("letter_grade", 1) === "Incomplete"
code | Uses case/when and exclusive range | /\bcase\b[\s\S]*\.\.\./
