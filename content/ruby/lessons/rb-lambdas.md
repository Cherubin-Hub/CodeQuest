---
title: Lambdas and Stabby Procs
kind: theory_practice
xp: 10
---
=== theory
While blocks are one-off attachments to a single call, a **lambda** (`->(x) { ... }`) is a first-class callable object you can store in variables, pass into methods, and invoke with `.call(...)`:
```ruby
double = ->(n) { n * 2 }
puts double.call(7)         # 14

# Pass a lambda as a block using &
puts [1, 2, 3].map(&double).join(",")  # 2,4,6
```
Unlike plain Procs, lambdas enforce argument counts strictly and `return` only from the lambda itself.
=== task
1. Create a lambda `square = ->(n) { n * n }`.
2. Create a lambda `format_item = ->(name, qty: 1) { "#{name}x#{qty}" }`.
3. Write `def apply_all(items, fn)` that calls `items.map(&fn)` (or `items.map { |x| fn.call(x) }`).
4. Print:
   - `square.call(6)`
   - `format_item.call("Bolt", qty: 4)`
   - `apply_all([2, 3, 4], square).join(",")`
=== hint
Define `square = ->(n) { n * n }` and `format_item = ->(name, qty: 1) { "#{name}x#{qty}" }`. Call them with `.call(...)` and pass `&fn` to `.map`.
=== starter
square = nil
format_item = nil

def apply_all(items, fn)
  # Apply fn to every element in items
end

# Print square.call(6), format_item.call("Bolt", qty: 4), and apply_all([2, 3, 4], square)
=== solution
square = ->(n) { n * n }
format_item = ->(name, qty: 1) { "#{name}x#{qty}" }

def apply_all(items, fn)
  items.map(&fn)
end

puts square.call(6)
puts format_item.call("Bolt", qty: 4)
puts apply_all([2, 3, 4], square).join(",")
=== tests
output | Prints lambda calls and mapped array | 36\nBoltx4\n4,9,16
expr | Invokes square lambda via apply_all | $call("apply_all", [5], $var("square")).join(",") === "25"
code | Uses stabby lambda -> and .call | /->\s*\([^)]*\)[\s\S]*\.call\s*\(/
