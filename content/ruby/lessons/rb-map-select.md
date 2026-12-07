---
title: Transforming with map, select, find, and &:
kind: theory_practice
xp: 10
---
=== theory
Ruby's `Enumerable` module gives collections expressive, chainable pipelines:
- `.map` / `.collect`: transform every element
- `.select` / `.filter`: keep elements matching the block
- `.reject`: drop elements matching the block
- `.find` / `.detect`: return the first matching element (or `nil`)
- `.sort_by { |x| ... }`: sort by a computed key

When a block just calls a single zero-arg method on each item, use **symbol-to-proc** `&:method`:
```ruby
%w[  ada  bob ].map(&:strip).map(&:upcase)  # ["ADA", "BOB"]
["10", "25"].map(&:to_i)                    # [10, 25]
```
=== task
Given `raw_scores = [" 85 ", "42", " 91", "68"]`:
1. Convert and clean with `nums = raw_scores.map(&:strip).map(&:to_i)`.
2. Keep passing scores (`>= 70`) using `.select { |n| n >= 70 }` into `passed`.
3. Exclude scores below `50` from `nums` using `.reject { |n| n < 50 }` into `non_failing`.
4. Find the first score `>= 90` using `.find { |n| n >= 90 }` into `top_hit`.
5. Sort `["pear", "fig", "apple"]` by string length using `.sort_by(&:length)` into `by_len`.
6. Print:
   - `"Passed=#{passed.join(',')} NonFail=#{non_failing.join(',')} Top=#{top_hit}"`
   - `"Sorted=#{by_len.join(',')}"`
=== hint
`raw_scores.map(&:strip).map(&:to_i)` produces `[85, 42, 91, 68]`, and `%w[pear fig apple].sort_by(&:length)` sorts shortest-to-longest.
=== starter
raw_scores = [" 85 ", "42", " 91", "68"]
# Build nums, passed, non_failing, top_hit, and by_len, then print both lines
=== solution
raw_scores = [" 85 ", "42", " 91", "68"]
nums = raw_scores.map(&:strip).map(&:to_i)
passed = nums.select { |n| n >= 70 }
non_failing = nums.reject { |n| n < 50 }
top_hit = nums.find { |n| n >= 90 }
by_len = %w[pear fig apple].sort_by(&:length)

puts "Passed=#{passed.join(',')} NonFail=#{non_failing.join(',')} Top=#{top_hit}"
puts "Sorted=#{by_len.join(',')}"
=== tests
output | Prints filtered, rejected, found, and sorted results | Passed=85,91 NonFail=85,91,68 Top=91\nSorted=fig,pear,apple
expr | Produces passed and by_len | $var("passed").join(",") === "85,91" && $var("by_len").join(",") === "fig,pear,apple"
code | Uses symbol-to-proc &: | /&:(strip|to_i|length)/
