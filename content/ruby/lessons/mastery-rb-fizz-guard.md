---
title: Challenge: Access & Tier Guard
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine Ruby's **truthiness**, `unless`, `case`/`when` with ranges, and loop control (`next if`, `break if`) to build an access & tier scanner.
=== task
Write `def evaluate_badge(name, points, suspended = false)`:
1. Return `"DENIED:#{name}"` immediately if `suspended` is truthy or `name.nil?` or `name.empty?`.
2. Unless `points` is `nil` or negative (`points < 0`), use `case points` to pick a tier:
   - `90..100` -> `"GOLD"`
   - `60...90` -> `"SILVER"`
   - `0...60` -> `"BRONZE"`
   - `else` -> `"INVALID"`
   (If `points` is `nil` or `< 0`, return `"INVALID"`.)
3. Return `"#{tier}:#{name}"`.
4. Then loop with `n` from `1..6` (or `while`), skipping `n == 2` (`next if n == 2`) and stopping if `n > 4` (`break if n > 4`), collecting `codes = []` of `"##{n}"`.
5. Print:
   - `evaluate_badge("Ada", 92)`
   - `evaluate_badge("Bob", 60)`
   - `evaluate_badge("Cat", 40, true)`
   - `"Scans=#{codes.join(',')}"`
=== hint
Use postfix `return "DENIED:#{name}" if suspended || name.nil? || name.empty?` at the top of `evaluate_badge`.
=== starter
def evaluate_badge(name, points, suspended = false)
  # Guard suspended/empty names and classify points with case/when
end

codes = []
# Loop 1..6 with next if n == 2 and break if n > 4
=== solution
def evaluate_badge(name, points, suspended = false)
  return "DENIED:#{name}" if suspended || name.nil? || name.empty?
  return "INVALID" if points.nil? || points < 0

  tier = case points
         when 90..100 then "GOLD"
         when 60...90 then "SILVER"
         when 0...60 then "BRONZE"
         else "INVALID"
         end
  "#{tier}:#{name}"
end

codes = []
for n in 1..6
  next if n == 2
  break if n > 4
  codes << "##{n}"
end

puts evaluate_badge("Ada", 92)
puts evaluate_badge("Bob", 60)
puts evaluate_badge("Cat", 40, true)
puts "Scans=#{codes.join(',')}"
=== tests
output | Evaluates badges and scan sequence | GOLD:Ada\nSILVER:Bob\nDENIED:Cat\nScans=#1,#3,#4
expr | Evaluates edge cases via $call | $call("evaluate_badge", "Dan", 0) === "BRONZE:Dan" && $call("evaluate_badge", "", 50) === "DENIED:"
code | Uses case/when and postfix next/break | /\bcase\b[\s\S]*\bnext\s+if\b[\s\S]*\bbreak\s+if\b/
