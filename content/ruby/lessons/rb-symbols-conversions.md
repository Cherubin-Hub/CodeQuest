---
title: Symbols and Type Conversions
kind: theory_practice
xp: 10
---
=== theory
A **Symbol** like `:active` is an immutable, interned identifier used heavily in Ruby for keys, statuses, and method names. Unlike `"active"`, two `:active` symbols always represent the exact same identifier.

Convert between strings, symbols, integers, and floats with `.to_sym`, `.to_s`, `.to_i`, and `.to_f`:
```ruby
status = "pending".to_sym   # :pending
puts status == :pending     # true
puts "42".to_i + 8          # 50
puts "3.5".to_f * 2         # 7.0
puts 99.to_s                # "99"
```
=== task
Given `raw_role = "admin"`, `raw_qty = "4"`, and `raw_price = "12.5"`:
1. Convert `role = raw_role.strip.downcase.to_sym`.
2. Convert `qty = raw_qty.to_i` and `unit_price = raw_price.to_f`.
3. Compute `total = qty * unit_price`.
4. Print `"Role=:#{role.to_s} IsSym=#{role == :admin} Total=#{total}"`.
=== hint
Call `.to_sym` on `"admin"`, `.to_i` on `"4"`, and `.to_f` on `"12.5"`. Multiplying an Integer by a Float produces a Float (`50.0`).
=== starter
raw_role = "admin"
raw_qty = "4"
raw_price = "12.5"
# Convert types, compute total, and print the summary
=== solution
raw_role = "admin"
raw_qty = "4"
raw_price = "12.5"

role = raw_role.strip.downcase.to_sym
qty = raw_qty.to_i
unit_price = raw_price.to_f
total = qty * unit_price

puts "Role=:#{role.to_s} IsSym=#{role == :admin} Total=#{total}"
=== tests
output | Converts strings to symbol, integer, and float | Role=:admin IsSym=true Total=50.0
expr | Converts role to symbol :admin and qty to 4 | $var("role") === ":admin" && $var("qty") === 4
code | Uses to_sym, to_i, and to_f | /\.to_sym\b[\s\S]*\.to_i\b[\s\S]*\.to_f\b/
