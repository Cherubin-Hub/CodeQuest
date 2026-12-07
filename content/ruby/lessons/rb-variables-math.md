---
title: Variables, Constants, and Arithmetic
kind: theory_practice
xp: 10
---
=== theory
Ruby uses `snake_case` for local variables and `UPPER_CASE` for constants. Three core literals represent emptiness and booleans: `nil`, `true`, and `false`.

Watch Ruby's division rule:
```ruby
MAX_RETRIES = 3
count = 5
puts count / 2      # 2  (integer / integer -> integer division!)
puts 5.0 / 2        # 2.5 (float division when at least one side is a float)
puts 2 ** 4         # 16  (** is exponentiation)
```
=== task
1. Define a constant `BASE_BONUS = 10`.
2. Define `total_items = 7`, `group_count = 2`, and `pending_note = nil`.
3. Compute:
   - `per_group = total_items / group_count` (integer division)
   - `exact_avg = 7.0 / group_count` (float division)
   - `power_val = 3 ** 3`
4. Print `Per=#{per_group} Exact=#{exact_avg} Power=#{power_val} Nil=#{pending_note.nil?} Bonus=#{BASE_BONUS}`.
=== hint
Remember `7 / 2` gives `3`, while `7.0 / 2` gives `3.5`, and `**` raises to a power.
=== starter
BASE_BONUS = 10
# Define total_items, group_count, pending_note, compute values, and print the summary
=== solution
BASE_BONUS = 10
total_items = 7
group_count = 2
pending_note = nil

per_group = total_items / group_count
exact_avg = 7.0 / group_count
power_val = 3 ** 3

puts "Per=#{per_group} Exact=#{exact_avg} Power=#{power_val} Nil=#{pending_note.nil?} Bonus=#{BASE_BONUS}"
=== tests
output | Prints integer division, float division, exponent, nil check, and constant | Per=3 Exact=3.5 Power=27 Nil=true Bonus=10
expr | Stores expected variables and constant | $var("per_group") === 3 && $var("exact_avg") === 3.5 && $var("power_val") === 27 && $var("BASE_BONUS") === 10
code | Uses ** exponent and nil | /\*\*/
