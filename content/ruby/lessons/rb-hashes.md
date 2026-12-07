---
title: Hashes and Symbol Keys
kind: theory_practice
xp: 10
---
=== theory
Ruby **Hashes** map keys to values and preserve insertion order. Use concise symbol-key syntax `{ a: 1, b: 2 }` or hash rockets `{ "a" => 1 }` for string keys:
```ruby
prices = { apple: 3, bread: 5 }
puts prices[:apple]                  # 3
puts prices.fetch(:milk, 0)          # 0 (safe default)
```
Essential hash methods:
- `.keys`, `.values`, `.key?(:apple)` / `.has_key?(:apple)`
- `.merge(other)` (returns a new combined hash)
- `.delete(:bread)` (removes key and returns its value)
- `.each { |k, v| ... }`
=== task
1. Create `stock = { pen: 10, book: 4, mug: 7 }`, and a string-keyed lookup `codes = { "pen" => "P1", "book" => "B2" }`.
2. Update `merged = stock.merge(book: 6, lamp: 2)`.
3. Delete `:mug` from `merged` (`removed = merged.delete(:mug)`).
4. Build `lines = []` using `merged.each { |k, v| lines << "#{k}=#{v}" }`.
5. Print:
   - `"Code=#{codes['pen']} Fetch=#{merged.fetch(:desk, 0)} HasLamp=#{merged.key?(:lamp)} Removed=#{removed}"`
   - `"Keys=#{merged.keys.map(&:to_s).join(',')} Sum=#{merged.values.sum}"`
   - `"Entries=#{lines.join(' ')}"`
=== hint
Use `stock.merge(book: 6, lamp: 2)` (or `stock.merge({ book: 6, lamp: 2 })`) and `merged.delete(:mug)` to remove `:mug` and capture `7`.
=== starter
stock = { pen: 10, book: 4, mug: 7 }
codes = { "pen" => "P1", "book" => "B2" }
# Merge updates, delete :mug, iterate with each, and print the 3 summary lines
=== solution
stock = { pen: 10, book: 4, mug: 7 }
codes = { "pen" => "P1", "book" => "B2" }

merged = stock.merge(book: 6, lamp: 2)
removed = merged.delete(:mug)

lines = []
merged.each { |k, v| lines << "#{k}=#{v}" }

puts "Code=#{codes['pen']} Fetch=#{merged.fetch(:desk, 0)} HasLamp=#{merged.key?(:lamp)} Removed=#{removed}"
puts "Keys=#{merged.keys.map(&:to_s).join(',')} Sum=#{merged.values.sum}"
puts "Entries=#{lines.join(' ')}"
=== tests
output | Prints hash lookups, keys, sum, and entries | Code=P1 Fetch=0 HasLamp=true Removed=7\nKeys=pen,book,lamp Sum=18\nEntries=pen=10 book=6 lamp=2
expr | Updates merged hash accurately | $var("merged").book === 6 && $var("merged").lamp === 2 && $var("removed") === 7
code | Uses fetch, merge, delete, and each | /\.merge\b[\s\S]*\.delete\b[\s\S]*\.each\b[\s\S]*\.fetch\b/
