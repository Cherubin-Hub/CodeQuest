---
title: while, until, break, and next
kind: theory_practice
xp: 10
---
=== theory
Ruby supports both `while` (runs while condition is truthy) and `until` (runs until condition becomes truthy — the inverse of `while`):
```ruby
n = 0
while n < 5
  n += 1
  next if n.even?   # skip even numbers (Ruby's continue!)
  break if n > 4    # exit loop early
  puts n
end
```
Notice Ruby uses `next` instead of `continue`, and postfix `if` modifiers make `next if ...` and `break if ...` read like English.
=== task
1. Using a `while` loop from `i = 1` up to `8`:
   - Skip multiples of `3` using `next if i % 3 == 0`.
   - Stop the loop if `i > 6` using `break if i > 6`.
   - Collect kept numbers into `kept = []`.
2. Using an `until` loop starting at `countdown = 3`, push `countdown` into `ticks = []` and decrement `countdown -= 1` until `countdown == 0`.
3. Print `"Kept=#{kept.join(',')} Ticks=#{ticks.join(',')}"`.
=== hint
Increment `i` at the top or before `next if i % 3 == 0` so you never trigger an infinite loop!
=== starter
kept = []
ticks = []
# Use while (with next if and break if) and until loops, then print Kept and Ticks
=== solution
kept = []
i = 0
while i < 8
  i += 1
  next if i % 3 == 0
  break if i > 6
  kept << i
end

ticks = []
countdown = 3
until countdown == 0
  ticks << countdown
  countdown -= 1
end

puts "Kept=#{kept.join(',')} Ticks=#{ticks.join(',')}"
=== tests
output | Prints filtered while sequence and until countdown | Kept=1,2,4,5 Ticks=3,2,1
expr | Populates kept and ticks arrays | $var("kept").join(",") === "1,2,4,5" && $var("ticks").join(",") === "3,2,1"
code | Uses while, until, next, and break | /\bwhile\b[\s\S]*\bnext\b[\s\S]*\bbreak\b[\s\S]*\buntil\b/
